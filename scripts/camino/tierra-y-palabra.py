"""1962-1978: a farm, from sunrise to the first lamp of the evening."""
from kit import *
rnd.seed(1962)
mats(ground=('earth', 3.0, 2.4, 0), stone=('stone', 2.2, 2.4), plas=('boards', 1.7, 1.6), tile=('iron', 1.1, 2.6), earth=('grass', 4.2, 1.4), wood=('wood', 1.5, 2.4))
ST.update(sun=(-.60, .34, -.50), roofs=False, water=(5.6, -13.6, 60, -10.6, -.42), door=(.3, 42.4, 0, 0)); BO, GR = PLAS, EARTH
FAR[0] = lambda p, lay: .06 if lay == GR and p[:, 0].max() - p[:, 0].min() > 8 else .4 if abs(p[:, 0]).min() > 9 or p[:, 1].min() > 46 else 1.0
# ---------- the path, the fields, the canal ----------
px = lambda y: .35 * math.sin(y * .16); wd = 1.75
for i in range(34):
    a, b = -10 + i * 1.8, -10 + (i + 1) * 1.8
    for j in range(4): u0, u1 = -wd + j * wd / 2, -wd + (j + 1) * wd / 2; z = lambda u: .04 * (1 - (u / wd) ** 2) - (.03 if abs(abs(u) - .85) < .1 else 0); quad([(px(a) + u0, a, z(u0)), (px(a) + u1, a, z(u1)), (px(b) + u1, b, z(u1)), (px(b) + u0, b, z(u0))], COB, '#e6cfaa', 20)
    for s in (-1, 1):
        for k in range(3):
            e, f = wd + k * 2.4, min(wd + (k + 1) * 2.4, 5.4 if s > 0 and 7.5 < b and a < 15 else 99)
            if f <= e: continue
            q = [(px(a) + s * e, a, .0 if k else -.005), (px(a) + s * f, a, .02), (px(b) + s * f, b, .02), (px(b) + s * e, b, .0 if k else -.005)]; quad(q if s > 0 else q[::-1], GR, '#dfe6a8')
        ground(*((8.8, 60) if s > 0 else (-60, -8.8)), a, b, -.02, GR, '#ccd98e', 26) if not (s > 0 and 9 < a + .9 < 15) else None
ground(-60, 60, 51, 130, -.05, GR, '#b9cc82', 40); ground(-60, 60, -30, -10, -.05, GR, '#b9cc82', 40)
quad([(5.4, 10.6, .02), (5.4, 13.6, .02), (5.4, 13.6, -1.2), (5.4, 10.6, -1.2)][::-1], STONE, '#cdbb98')
for y0, y1 in ((10.2, 10.6), (13.6, 14.0)): box((5.42, y0, -1.2), (60, y1, .22), STONE, '#dccaa4', 10, skip='b')
box((5.0, 10.2, -1.2), (5.42, 14.0, .22), STONE, '#dccaa4', 10, skip='b'); ground(8.8, 60, 9.8, 10.2, -.02, GR, '#ccd98e', 26); ground(8.8, 60, 14, 15.2, -.02, GR, '#ccd98e', 26)
ground(5.4, 8.8, 6.2, 10.2, 0, GR, '#d6df9c', 3.4); ground(5.4, 8.8, 14, 15.2, 0, GR, '#d6df9c', 3.4)
# 1: the gate that shares the water out
for y in (11.2, 13.0): box((5.9, y - .07, -1.2), (6.06, y + .07, 1.55), WOOD, '#a98457', 10, True)
box((5.9, 11.0, 1.55), (6.06, 13.2, 1.72), WOOD, '#8f6c45', 10); box((5.94, 11.27, -.25), (6.02, 12.93, .62), WOOD, '#c09a68', 20); pipe([(5.98, 12.1, .6), (5.98, 12.1, 2.05)], .028, FLAT, '#4a4643', 120, 8)
for a in np.linspace(0, math.pi, 4)[:3]: pipe([(5.98 - .02, 12.1 - .3 * math.cos(a), 1.9 - .3 * math.sin(a)), (5.98 - .02, 12.1 + .3 * math.cos(a), 1.9 + .3 * math.sin(a))], .014, FLAT, '#8f2d22', 90, 6)
pipe([(5.96, 12.1 + .3 * math.cos(a), 1.9 + .3 * math.sin(a)) for a in np.linspace(0, 6.283, 21)], .02, FLAT, '#8f2d22', 110, 6)
prop('wooden_bucket_01', (4.75, 11.0, 0), 20, .34, tris=900); 
# ---------- rows of young crops, fence, trees ----------
def corn(x, y, h, k):
    q = random.Random(k); pipe([(x, y, 0), (x + .03, y, h)], .016, FLAT, '#8aa04a', 20, 4)
    for i in range(7):
        a = i * 2.5 + q.random(); z = h * (.14 + .12 * i); l = h * .42 * q.uniform(.8, 1.1); d = np.array([math.cos(a), math.sin(a), 0]); s = np.array([-math.sin(a), math.cos(a), 0]) * .035; p0 = np.array([x, y, z]); p1 = p0 + d * l * .5 + [0, 0, l * .42]; p2 = p0 + d * l + [0, 0, l * .05]; c = shade('#7fa045', q.uniform(.8, 1.25))
        for u in ([p0 - s * .5, p0 + s * .5, p1 + s, p1 - s], [p1 - s, p1 + s, p2]): quad(u, FLAT, c, 30, ns=[unit(d * .3 + np.array([0, 0, 1]))] * len(u)); quad(u[::-1], FLAT, c, 30, ns=[unit(d * .3 + np.array([0, 0, 1]))] * len(u))
k = 0
for r in range(4):
    for i in range(20):
        y = 17.5 + i * .95; k += 1; r * 1.05 + 4.6 < 8.6 and corn(4.6 + r * 1.05 + rnd.uniform(-.08, .08), y + rnd.uniform(-.1, .1), rnd.uniform(1.0, 1.5), k)
    box((4.6 + r * 1.05 - .22, 17, -.02), (4.6 + r * 1.05 + .22, 36.6, .07), COB, '#b58d62', skip='b')
for y in np.arange(-6, 40, 2.3):
    if not 9.5 < y < 14.2: x = 3.1 + px(y); pipe([(x, y, -.05), (x + rnd.uniform(-.03, .03), y, 1.12)], .055, WOOD, '#a5875f', 0, 6, True)
for z in (.45, .78, 1.03):
    for a, b in ((-6, 8.0), (14.7, 40)): pipe([(3.1 + px(y) - .05, y, z + .015 * math.sin(y * 3)) for y in np.arange(a, b, 1.15)], .006, FLAT, '#8b8680', 80, 3)
# ---------- the house with its porch, painted boards and a tin roof ----------
hx0, hx1, hy0, hy1, PF, HH = -9.0, -5.1, 13.2, 28.6, -2.75, 2.75; TINT, TRIM = '#7fc0b4', '#f3ead2'; FZ = .34
box((hx0, hy0, 0), (PF, hy1, FZ - .02), STONE, '#d9c7a2', skip='bt'); [box((hx1, hy0 + i * .22, FZ - .04), (PF + .04, hy0 + (i + 1) * .22 - .008, FZ), WOOD, shade('#c59b6a', rnd.uniform(.86, 1.08)), 30, skip='b') for i in range(70)]
wall((hx1, hy0, FZ), 90, hy1 - hy0, HH, [(3.4, 1.05, 1.25, .95, False, None), (6.6, 1.1, 2.15, 0, False, 'door'), (9.8, 1.05, 1.25, .95, False, None), (13.4, 1.05, 1.25, .95, False, 'lit')], BO, TINT, .12, trim=TRIM, turn=False)
wall((hx0, hy0, FZ), 0, hx1 - hx0, HH, [(1.9, 1.0, 1.25, .95, False, 'dark')], BO, TINT, .12, trim=TRIM); wall((hx1, hy1, FZ), 180, hx1 - hx0, HH, [], BO, TINT, .12); wall((hx0, hy1, FZ), -90, hy1 - hy0, HH, [], BO, TINT, .12)
for y0 in (hy0, hy1): q = [(hx0, y0, FZ + HH), (hx1, y0, FZ + HH), (hx1 - 1.95, y0, FZ + HH + 1.35)]; quad(q if y0 == hy0 else q[::-1], BO, TINT)
for yc in (16.6, 23.0):                                                             # open shutters
    for s in (-1, 1):
        with at((hx1 + .06, yc + s * .56, FZ + .95), 90 + (0 if s > 0 else 180)): [box((.0, -.05 - .0, .03 + i * .118), (.52, -.03, .125 + i * .118), FLAT, '#3f6f7d', 30) for i in range(10)] if s > 0 else [box((.0, .03, .03 + i * .118), (.52, .05, .125 + i * .118), FLAT, '#3f6f7d', 30) for i in range(10)]; pm = -1 if s > 0 else 1; [box((u - .03, min(pm * .025, pm * .07), 0), (u + .03, max(pm * .025, pm * .07), 1.23), FLAT, '#345e6a', 30) for u in (.03, .5)]
rz = FZ + HH; y0, y1 = hy0 - .45, hy1 + .45
slope((hx1 + .35, y0, rz + .10), (hx1 + .35, y1, rz + .10), (hx1 - 1.95, y1, rz + 1.42), (hx1 - 1.95, y0, rz + 1.42), TILE, '#c98f74', under=(WOOD, '#8f6c45'), turn=True); slope((hx0 - .35, y1, rz + .10), (hx0 - .35, y0, rz + .10), (hx1 - 1.95, y0, rz + 1.42), (hx1 - 1.95, y1, rz + 1.42), TILE, '#c98f74', under=(WOOD, '#8f6c45'), turn=True)
slope((PF + .45, y0, rz - .50), (PF + .45, y1, rz - .50), (hx1 - .0, y1, rz - .04), (hx1 - .0, y0, rz - .04), TILE, '#bf8a70', under=(WOOD, '#a98457'), turn=True)
for y in (hy0 + .12, 17.0, 20.8, 24.6, hy1 - .12): box((PF - .10, y - .055, FZ), (PF + .01, y + .055, rz - .50), WOOD, TRIM, 40, True)
box((PF - .12, y0 + .3, rz - .62), (PF + .03, y1 - .3, rz - .50), WOOD, TRIM, 30)
for a, b in ((24.65, hy1 - .17),):                 # railing
    box((PF - .09, a, FZ + .82), (PF + .0, b, FZ + .90), WOOD, TRIM, 40); box((PF - .08, a, FZ + .12), (PF - .01, b, FZ + .18), WOOD, TRIM, 40); [box((PF - .065, y - .02, FZ + .18), (PF - .025, y + .02, FZ + .82), WOOD, TRIM, 40, True) for y in np.arange(a + .16, b, .21)]
for i in range(2): box((PF + i * .32, 17.4, 0), (PF + .34 + i * .32, 20.4, FZ - .16 * (i + 1) + .0), STONE, '#d9c7a2', skip='b')
# 2: a table on the porch, a hat and a paper that says land
prop('WoodenTable_02', (-3.75, 15.6, FZ), 90, .74, tris=900); tz = FZ + .74; sheet('titulo', (-3.60, 15.45, tz + .008), .46, .34, 'up', 82, 0); prop('fishermans_hat', (-3.95, 15.75, tz), 30, .15, tris=1000, tint='#e0c68c'); prop('Rockingchair_01', (-4.2, 17.0, FZ), 60, 1.0, tris=1600); prop('machete', (-3.72, 14.95, tz), 12, tris=400, scale=.8)
# 3: a newspaper and a radio on the rail side
prop('small_wooden_table_01', (-3.35, 22.6, FZ), 90, .66, tris=700); rz2 = FZ + .66
with at((-3.45, 22.95, rz2), 78):
    box((-.21, -.09, 0), (.21, .09, .27), WOOD, '#b0744a', 120); box((-.195, -.10, .02), (.195, -.09, .25), FLAT, '#efe2c0', 60); [box((-.18, -.104, .05 + i * .022), (.03, -.10, .060 + i * .022), FLAT, '#7a5a34') for i in range(8)]; box((.05, -.105, .15), (.18, -.10, .235), FLAT, '#ffe2a0', 120); [pipe([(x, -.10, .085), (x, -.125, .085)], .020, FLAT, '#3a2a1c', 120, 12, True) for x in (.075, .155)]; pipe([(-.16, .06, .27), (-.30, .10, .86)], .003, FLAT, '#c9c3b4', 200, 4)
sheet('diario', (-3.28, 22.42, rz2 + .008), .34, .47, 'up', 84, 0); prop('painted_wooden_chair_02', (-4.2, 22.0, FZ), 70, .92, tris=900, tint='#d9a24a')
# 4: the calendar by the door
sheet('almanaque', (hx1 + .012, 25.0, FZ + 1.55), .46, .64, 'e', 0, 0); box((hx1, 24.99, FZ + 1.87), (hx1 + .03, 25.01, FZ + 1.90), FLAT, '#4a4643'); prop('painted_wooden_bench', (-4.55, 26.4, FZ), 90, .84, tris=700, tint='#c9774a'); lathe((-3.2, 24.0, FZ), [(.10, 0), (.14, .2), (.15, .22)], WOOD, '#c47a55', 0, 14); leafy((-3.2, 24.0, FZ + .42), .26, '#5d8a3c', 110, .08, 1, 4)
# 5: the kitchen shelter, a bulb that went out and a lamp that did not
for x, y in ((-4.9, 33.2), (-2.4, 33.2), (-4.9, 36.4), (-2.4, 36.4)): pipe([(x, y, 0), (x, y, 2.45)], .06, WOOD, '#a5875f', 0, 7)
slope((-2.0, 32.8, 2.42), (-2.0, 36.8, 2.42), (-5.3, 36.8, 3.05), (-5.3, 32.8, 3.05), TILE, '#b9b2a4', under=(WOOD, '#8f6c45'), turn=True); pipe([(-2.42, 34.8, 2.40), (-4.9, 34.8, 2.62)], .05, WOOD, '#a5875f', 0, 6)
pipe([(-3.0, 34.8, 2.45), (-3.0, 34.8, 1.98)], .006, FLAT, '#26221f', 0, 4); lathe((-3.0, 34.8, 1.92), [(.018, .07), (.02, .02), (.034, -.03), (.03, -.06), (.001, -.08)], FLAT, '#b9b6ae', 220, 12, True)
table((-3.1, 34.7, 0), .8, 1.5, .78, '#b98a5c', 0); prop('vintage_oil_lamp', (-3.0, 34.45, .78), 0, .36, tris=1400); glows.append([-3.0, 34.45, .97, .55, 1]); lamps.append(((-3.0, 34.45, 1.0), 30, .05)); prop('pot_enamel_01', (-3.2, 35.1, .78), 0, .16, tris=800); prop('wooden_stool_01', (-2.2, 35.3, 0), 0, .46, tris=700) ; prop('brass_pot_01', (-4.4, 35.6, 0), 0, .4, tris=800)
lamps.append(((-5.6, 26.6, FZ + 1.6), 9, .3))
# the post with its wire, trees, palms, hens' corner
for y in (3.5, 31.5): box((-3.55, y - .07, 0), (-3.41, y + .07, 6.4), WOOD, '#a5875f', 0, True); box((-4.1, y - .05, 5.8), (-2.86, y + .05, 5.92), WOOD, '#8f6c45', 0)
for x in (-4.0, -2.95): pipe([(x, 3.5 + 28 * t, 5.95 - 1.3 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 15)], .010, FLAT, '#26221f', 0, 3)
tree((-6.2, 7.6, 0), 4.6, 2.0, '#4f7f35', 1); tree((5.4, 3.0, 0), 4.2, 1.8, '#5d8a3c', 2); tree((-7.8, 34, 0), 5.0, 2.2, '#4a7a35', 3); tree((6.6, 41, 0), 4.6, 2.0, '#5d8a3c', 4)
for x, y, s in ((9.5, 22, 1.1), (-11, 20, 1.2), (12, 34, 1.0), (-4.8, 46, 1.0), (4.4, 47, 1.1), (-13, 5, 1.0)): palms.append((x, y, 6.5 * s, s)); pipe([(x, y, -.2), (x + .15, y, 3), (x, y, 6.5 * s)], lambda u: .2 * (1.2 - .5 * u), BARK, '#a89a82', 0, 9)
for i, (x, y, r) in enumerate(((-3.2, 9.6, .5), (4.0, 7.2, .45), (-4.6, 11.6, .6), (3.9, 15.6, .4), (-3.0, 30.2, .5), (3.9, 38.4, .55), (-2.7, 39.6, .5), (3.0, 45, .8), (-1.9, 46, .7))): leafy((x, y, r * .6), r, '#5f8a3c', 130, .13, .85, i)
grass(-4.2, -1.9, -4, 13, 260); grass(1.9, 4.6, -4, 10, 220); grass(1.9, 4.2, 15, 42, 330); grass(-2.6, -1.9, 29, 42, 90); grass(-6, 6, 43.5, 52, 150, h=.24)
prop('tree_stump_01', (-2.95, 5.6, 0), 0, .42, tris=700)
stop(0, 0, None, (-2.95, 5.6, .40)); stop(9.0, .6, (5.90, 12.1, 1.30), (5.21, 13.7, .22), .55); stop(13.6, -.2, (-3.62, 15.5, tz + .06), (-3.55, 16.28, tz)); stop(20.4, -.2, (-3.35, 22.6, rz2 + .22), (-2.80, 25.0, FZ + .90)); stop(23.3, -.5, (hx1 + .03, 25.0, FZ + 1.5), (-2.80, 26.6, FZ + .90)); stop(32.4, 0, (-3.0, 34.55, 1.34), (-3.1, 35.32, .78))
run('tierra-y-palabra')
