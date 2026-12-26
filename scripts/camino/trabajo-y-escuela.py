"""1980-1997: a building site at midday, in a city that grows; behind it, the school."""
from kit import *
rnd.seed(1980)
mats(ground=('sand', 3.2, 1.6, 0), stone=('block', 1.6, 2.2), plas=('conc', 3.0, 1.4), tile=('iron', 1.1, 2.6), earth=('sand', 3.6, 1.4), wood=('planks', 1.5, 1.4), bark=('bark', 1.0, 2.0))
ST.update(sun=(-.52, .40, -.76), roofs=False, door=(-.3, 42.6, 0, 0)); CON, BLK, IRON = PLAS, STONE, TILE
FAR[0] = lambda p, lay: .05 if lay == EARTH else .3 if abs(p[:, 0]).min() > 9 or p[:, 1].min() > 46 or p[:, 2].min() > 3.6 else 1.0
ground(-5.6, 5.6, -10, 50, 0, COB, '#eadbc0', 2.8, 0, lambda x, y: .035 * math.sin(x * 1.3 + y * .7) * (abs(x) < 5)); ground(-70, -5.6, -30, 120, -.03, EARTH, '#cfc6a4', 32); ground(5.6, 70, -30, 120, -.03, EARTH, '#cfc6a4', 32); ground(-5.6, 5.6, 50, 120, -.03, EARTH, '#cfc6a4', 35); ground(-5.6, 5.6, -30, -10, -.03, EARTH, '#cfc6a4', 20)
# ---------- the building that rises on the left: columns, slabs, walls half laid ----------
X0, X1, ZS = -10.6, -4.3, 3.1
for y in (2, 7, 12, 17, 22, 27):
    for x in (X0, -7.4, X1):
        box((x - .17, y - .17, 0), (x + .17, y + .17, ZS), CON, '#d7d3ca', 0, skip='b'); box((x - .17, y - .17, ZS + .2), (x + .17, y + .17, ZS * 2 + .2 if y < 20 else ZS + .5), CON, '#d7d3ca', 0, skip='b')
        zt = ZS * 2 + .2 if y < 20 else ZS + .5
        for a in (-.11, .11):
            for b in (-.11, .11): pipe([(x + a, y + b, zt - .02), (x + a * 1.1, y + b, zt + .75 + rnd.uniform(-.1, .2))], .011, FLAT, '#8a4f33', 60, 4)
box((X0 - .5, 1.4, ZS), (X1 + .55, 27.6, ZS + .2), CON, '#cfcbc2'); box((X0 - .5, 1.4, ZS * 2 + .2), (X1 + .55, 17.6, ZS * 2 + .4), CON, '#cfcbc2'); box((X1 - .14, 1.8, ZS - .3), (X1 + .14, 27.2, ZS), CON, '#c4c0b6')
def blocks(x, y0, y1, rows, gap=None):
    """a block wall along y with a toothed end"""
    for r in range(rows):
        z = r * .2; off = .2 if r % 2 else 0; y = y0 - off; stp = y1 - r * .14 if gap else y1
        a = max(y, y0); 
        while a < stp - .05: b = min((math.floor((a - y0 + off) / .4 + 1e-6) + 1) * .4 + y0 - off, stp); k = rnd.uniform(.9, 1.06); box((x - .075, a + .004, z + .004), (x + .075, b - .004, z + .196), BLK, shade('#cfcac0', k), 0, skip='b' if r else ''); a = b
wall((X1 + .075, 2.17, 0), 90, 4.66, ZS - .3, [(2.3, 1.5, 1.2, 1.0)], BLK, '#d2cdc2', .15); wall((X1 + .075, 7.17, 0), 90, 4.66, ZS - .3, [(2.3, 1.0, 2.2, 0)], BLK, '#d2cdc2', .15); blocks(X1, 17.2, 20.6, 8, True)
wall((X0, 2, 0), 90, 25, ZS, [(4, 1.6, 1.2, 1), (14, 1.6, 1.2, 1)], BLK, '#c9c4b8', .15)
for s in (-.2, .2): pipe([(-3.45, 14.4 + s, 0), (-3.95, 14.4 + s, 3.75)], .028, WOOD, '#c9a06c', 10, 6)
for i in range(11): t = (i + .7) / 12; pipe([(-3.45 - .5 * t, 14.2, 3.75 * t), (-3.45 - .5 * t, 14.6, 3.75 * t)], .018, WOOD, '#c9a06c', 10, 6)
for y in (17.6, 18.8, 20.0, 21.2): pipe([(-5.2, y, 0), (-5.2, y, ZS)], .055, WOOD, '#c9a06c', 0, 7)                      # props under the fresh slab
# ---------- things of the work ----------
def pile(x, y, n, m, h, rot=0):
    with at((x, y, 0), rot):
        for r in range(h):
            for i in range(n):
                for j in range(m - (1 if r == h - 1 else 0)): box((i * .41 - .2, j * .21, r * .205), (i * .41 + .195, j * .21 + .2, r * .205 + .2), BLK, shade('#d2cdc2', rnd.uniform(.88, 1.06)), 0, skip='b')
pile(-3.3, 3.2, 2, 4, 4, 5); pile(3.6, 10.0, 2, 4, 3, -8)
for i, (x, y, r) in enumerate(((3.2, 17.6, 4), (3.25, 18.25, -6), (3.95, 17.9, 88), (3.2, 17.62, 2), (3.3, 18.2, 9), (3.25, 17.9, 40))): prop('cement_bag', (x, y, .0 + .15 * (i // 3)), r, .16, tris=500, tint='#cfc9bb')
for i in range(16): pipe([(4.3 + (i % 8) * .035, 3.0, .03 + .03 * (i // 8)), (4.3 + (i % 8) * .035 + rnd.uniform(-.05, .05), 9.2, .03 + .03 * (i // 8))], .013, FLAT, '#8a4f33', 70, 5)
def mound(x, y, r, h, col, lay=COB):
    K = 18; pr = [(r, 0), (r * .8, h * .22), (r * .5, h * .62), (r * .22, h * .92), (.01, h)]
    lathe((x, y, -.02), pr, lay, col, 0, K, True)
mound(-3.5, 23.6, 1.15, .85, '#f0dcb4'); mound(3.9, 14.3, .9, .6, '#c9c2b4')
with at((-3.2, 26.4, 0), 25):                                                       # the mixer
    for s in (-1, 1): pipe([(-.35, s * .3, 0), (0, s * .3, .85), (.35, s * .3, 0)], .03, FLAT, '#c07812', 90, 6)
    with at((0, 0, 0)): b0 = len(P); lathe((0, 0, 0), [(.10, -.42), (.34, -.30), (.40, 0), (.30, .28), (.20, .42)], FLAT, '#e0a020', 70, 20, True); lathe((0, 0, 0), [(.20, .42), (.17, .40), (.14, .1), (.01, .0)], FLAT, '#6b665c', 0, 20)
    for i in range(b0, len(P)): q = P[i]; c, t = math.cos(.9), math.sin(.9); P[i] = np.array([q[0] * c + q[2] * t, q[1], -q[0] * t + q[2] * c + .92]); n = N[i]; N[i] = np.array([n[0] * c + n[2] * t, n[1], -n[0] * t + n[2] * c])
    box((-.62, -.2, .3), (-.38, .2, .62), FLAT, '#c07812', 80)
prop('hand_truck', (3.8, 6.2, 0), -100, 1.2, tris=1000); prop('metal_jerrycan', (-3.0, 6.0, 0), 20, .46, tris=600); prop('trowel_01', (-3.2, 3.5, .82), 30, tris=400, scale=1.0)
# 1: the table where a trade is learned
table((2.95, 8.55, 0), .85, 1.9, .86, '#d9b27c', 0); prop('metal_toolbox', (2.95, 8.9, .86), 80, .26, tris=1000); prop('wooden_hammer_01', (2.66, 8.25, .86), 60, tris=400, scale=1.0); prop('hand_plane_no4', (2.95, 7.95, .86), 30, tris=600); prop('combination_wrench', (2.62, 8.55, .86), 100, tris=300, scale=1.0); prop('measuring_tape_01', (2.6, 7.85, .86), 0, tris=400, scale=1.0); prop('handsaw_wood', (2.85, 8.35, .87), 84, tris=500, scale=1.0)
# 2: the hard hat
def helmet(o, col, rot=0):
    with at(o, rot):
        pr = [(.137, .0), (.139, .035), (.130, .075), (.105, .112), (.065, .138), (.02, .148), (.001, .149)]; b = len(P); lathe((0, 0, 0), pr, FLAT, col, 170, 26, True); lathe((0, 0, 0), [(.137, .0), (.156, -.006), (.156, -.012), (.12, -.008)], FLAT, col, 170, 26); 
        for i in range(b, len(P)): P[i] = P[i] * [1.0, 1.22, 1]
        q = [(-.12, -.10, -.004), (.12, -.10, -.004), (.085, -.245, -.022), (-.085, -.245, -.022)]; quad(q[::-1], FLAT, shade(col, .96), 170); quad([np.array(v) - [0, 0, .006] for v in q], FLAT, shade(col, .7), 60)
        pipe([(0, -.165 * math.cos(a), .012 + .148 * math.sin(a)) for a in np.linspace(.12, math.pi - .12, 13)], .014, FLAT, shade(col, 1.04), 170, 6)
pile(-3.2, 15.6, 2, 3, 4, 88); helmet((-3.02, 15.95, .84), '#f0c020', 80); prop('garden_gloves_01', (-3.05, 15.6, .82), 40, tris=600, scale=1.0)
# 3: the plans and the Code
prop('wooden_table_02', (2.9, 22.2, 0), 90, .80, tris=700); sheet('plano', (2.75, 22.0, .81), .84, .60, 'up', -88, 0); tome((2.8, 22.78, .80), .24, .33, .055, '#d8c08a', -70); sheet('codigo', (2.8, 22.78, .862), .235, .32, 'up', -70, 0); helmet((3.15, 21.5, .82), '#e8e4da', -60); prop('plastic_monobloc_chair_01', (3.5, 23.6, 0), 210, .84, tris=900)
# 4: two cards that became one
prop('wooden_crate_01', (-3.1, 29.2, 0), 12, .62, tris=700); sheet('viejos', (-3.02, 28.96, .632), .20, .128, 'up', 96); sheet('carne', (-3.22, 29.12, .634), .20, .128, 'up', 70); sheet('nueva', (-2.98, 29.36, .636), .27, .174, 'up', 88); prop('modified_thermos', (-3.3, 29.45, .62), 0, .27, tris=700)
# 5: the school behind, its blackboard in the open
sx0, sx1, sy0, sy1 = 3.9, 9.5, 31.0, 40.5
wall((sx0, sy1, 0), -90, sy1 - sy0, 3.0, [(2.0, 1.3, 1.3, 1.0, False, 'dark'), (7.6, 1.3, 1.3, 1.0, False, 'dark')], CON, '#8fc7e0', .16, dado=(1.0, '#2f6d9c'), trim='#f7f2e2'); wall((sx0, sy0, 0), 0, sx1 - sx0, 3.0, [(2.8, 1.2, 1.3, 1.0, False, 'dark')], CON, '#8fc7e0', .16, dado=(1.0, '#2f6d9c'), trim='#f7f2e2'); wall((sx1, sy1, 0), 180, sx1 - sx0, 3.0, [], CON, '#8fc7e0', .16, dado=(1.0, '#2f6d9c'))
slope((sx0 - .9, sy1 + .5, 3.0), (sx0 - .9, sy0 - .5, 3.0), (sx1, sy0 - .5, 3.6), (sx1, sy1 + .5, 3.6), IRON, '#d0cbc0', turn=True)
box((sx0 - .1, 34.45, .95), (sx0 - .02, 36.75, 2.35), WOOD, '#a8784a', 40); sheet('pizarra', (sx0 - .105, 35.6, 1.66), 2.05, 1.24, 'w', 0, 0); box((sx0 - .2, 34.6, .92), (sx0 - .1, 36.6, .96), WOOD, '#a8784a', 40); [pipe([(sx0 - .15, 35.0 + i * .13, .97), (sx0 - .15, 35.07 + i * .13, .97)], .008, FLAT, c, 0, 6, True) for i, c in enumerate(('#f7f2e2', '#f4e9b4', '#f2c4b4'))]
prop('SchoolDesk_01', (2.85, 37.2, 0), -90, .74, tris=900); prop('SchoolChair_01', (2.35, 37.2, 0), 90, .80, tris=800)
# ---------- the city that grows ----------
def block(x, y, w, d, h, col, seed):
    q = random.Random(seed); box((x - w / 2, y - d / 2, 0), (x + w / 2, y + d / 2, h), CON, col, skip='b'); box((x - w / 2 - .1, y - d / 2 - .1, h), (x + w / 2 + .1, y + d / 2 + .1, h + .5), CON, shade(col, .9), skip='b'); nz = int(h / 3)
    fx = -1 if x > 0 else 1; xf = x + fx * w / 2
    for z in range(nz):
        for i in range(int(d / 2.4)): yy = y - d / 2 + 1.2 + i * 2.4; lo, hi = sorted((xf, xf + fx * .04)); box((lo, yy - .6, z * 3 + 1.0), (hi, yy + .6, z * 3 + 2.3), FLAT, q.choice(['#33424f', '#3d4d5a', '#2a3742']), 190, skip='b')
        for i in range(int(w / 2.4)): xx = x - w / 2 + 1.2 + i * 2.4; box((xx - .6, y - d / 2 - .04, z * 3 + 1.0), (xx + .6, y - d / 2, z * 3 + 2.3), FLAT, q.choice(['#33424f', '#3d4d5a', '#2a3742']), 190, skip='nb')
for i, (x, y, w, d, h, c) in enumerate(((13, 8, 8, 10, 12, '#e6d3b0'), (14, 21, 9, 9, 9, '#d9a58c'), (24, 14, 10, 12, 18, '#c9d3d6'), (17, 48, 10, 10, 15, '#e9dfc4'), (30, 34, 10, 12, 21, '#d8c3a0'), (-17, 40, 9, 10, 12, '#c9d9c4'), (-20, 24, 10, 12, 15, '#e3cfa9'), (-16, 58, 10, 9, 18, '#dcb79a'), (6, 66, 11, 9, 12, '#d6dbd2'), (-3, 74, 9, 9, 18, '#e6d3b0'), (-20, 4, 9, 12, 9, '#d9c0a2'), (14, -8, 9, 9, 9, '#cfd6cc'))): block(x, y, w, d, h, c, i)
with at((-13.5, 33, 0)):                                                            # the crane
    for a in (-.6, .6):
        for b in (-.6, .6): pipe([(a, b, 0), (a, b, 24)], .07, FLAT, '#e0a020', 60, 5)
    for i in range(20):
        z = i * 1.2; s = 1 if i % 2 else -1; [pipe([(s * -.6, b, z), (s * .6, b, z + 1.2)], .04, FLAT, '#e0a020', 40, 4) for b in (-.6, .6)]; [pipe([(a, s * -.6, z), (a, s * .6, z + 1.2)], .04, FLAT, '#e0a020', 40, 4) for a in (-.6, .6)]
    for b in (-.5, .5): pipe([(-7, b, 24), (17, b - 4, 24)], .07, FLAT, '#e0a020', 60, 5)
    pipe([(-7, 0, 25.2), (0, 0, 27), (17, -4, 25)], .05, FLAT, '#e0a020', 60, 5); [pipe([(-7 + i * 1.2, -.5 - .2 * max(0, i - 5.8), 24), (-6.4 + i * 1.2, -.1 - .2 * max(0, i - 5.8), 25.3 + (.9 if 3 < i < 9 else 0))], .03, FLAT, '#e0a020', 40, 4) for i in range(20)]; box((-7.6, -.8, 22.8), (-6, .8, 24), CON, '#b9b5ab'); pipe([(11, -2.7, 24), (11, -2.7, 17)], .02, FLAT, '#26221f', 0, 4); box((10.2, -3.0, 16.2), (11.8, -2.4, 17), BLK, '#cfcac0')
for y in np.arange(-6, 30.5, 2.4): pipe([(5.3, y, 0), (5.3, y, 1.9)], .035, FLAT, '#8f8c86', 90, 6)                  # a tin fence towards the street
for y in np.arange(-6, 28.2, 2.4): box((5.34, y + .02, .08), (5.38, y + 2.38, 1.85), IRON, rnd.choice(['#c9cfc9', '#b9c6cc', '#d3c9b2']), 40, True)
tree((-4.4, 34.5, 0), 4.4, 1.8, '#5d8a3c', 3); tree((7.0, 44.5, 0), 4.6, 2.0, '#4f7f35', 5); grass(-5.6, -3.0, 30, 48, 170, 0, .18, '#8a9a52'); grass(2.0, 5.6, 41, 49, 110, 0, .18, '#8a9a52')
for x, y, s in ((-7.0, 45, 1.1), (3.6, 48.5, 1.0), (8.5, 28.5, 1.0)): palms.append((x, y, 6.5 * s, s)); pipe([(x, y, -.2), (x + .1, y, 3), (x, y, 6.5 * s)], lambda u: .2 * (1.2 - .5 * u), BARK, '#b5a58c', 0, 9)
box((1.9, 38.8, 0), (2.6, 39.6, .5), WOOD, '#c9a06c', 20)
stop(0, 0, None, (-3.05, 3.55, .82)); stop(6.4, 0, (2.72, 8.55, 1.0), (2.75, 9.33, .86)); stop(13.4, .1, (-3.02, 15.95, .96), (-2.98, 15.45 + .85, .82)); stop(20.2, -.2, (2.78, 22.35, .92), (3.05, 23.05, .80)); stop(26.8, .2, (-3.0, 29.2, .74), (-3.2, 29.75 - .1, .62)); stop(33.2, -.6, (3.79, 36.35, 1.18), (2.8, 37.05, .74), .5)
run('trabajo-y-escuela')
