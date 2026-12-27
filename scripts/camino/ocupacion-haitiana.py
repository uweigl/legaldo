"""1822-1843: a street of Santo Domingo under a grey morning, the gate in the city wall, the fields outside, and a window with
a candle at dusk. No soldiers, no portraits, no flags: the years are told by keys, a hoe, stakes, papers and a candle."""
from kit import *
rnd.seed(1822)
mats(ground=('cob', 2.0, 3.0, 0), wood=('wood', 1.5, 2.4))
ST.update(coco=1, sun=(-.46, .30, -.84), soft=2.2, door=(0, 45.6, 0, 0))
FAR[0] = lambda p, lay: .06 if lay == EARTH and p[:, 0].max() - p[:, 0].min() > 6 else .3 if p[:, 1].min() > 48 or abs(p[:, 0]).min() > 11 or p[:, 1].max() < -3 else .5 if p[:, 2].min() > 3.4 else 1.0
G0, G1 = 18.0, 19.7                                                                  # the wall of the city
# ---------- the street, inside ----------
def hz(x): return .06 * (1 - (x / 2.9) ** 2)
y = -8
while y < G1 + .6:
    for j in range(8): x0, x1 = -2.9 + 5.8 * j / 8, -2.9 + 5.8 * (j + 1) / 8; quad([(x0, y, hz(x0)), (x1, y, hz(x1)), (x1, y + .9, hz(x1)), (x0, y + .9, hz(x0))], COB, '#e6dcc8', 30)
    y += .9
YE = y
for side in (-1, 1):
    e, f = sorted((side * 2.9, side * 3.14)); y = -8
    while y < G0: l = rnd.uniform(.7, 1.1); k = rnd.uniform(.88, 1.06); box((e, y, -.02), (f, min(G0, y + l) - .004, .17), STONE, [int(v * k) for v in hx('#cfc0a0')], 10, skip='b'); y += l
    e, f = sorted((side * 3.14, side * X)); box((e, -8, 0), (f, G0, .155), STONE, '#c2b28f', 10, skip='b')
Hs = [(-1, -8, -.6, 4.2, PLAS, '#dcc9a0', [('door', -5.6, 1.2, 2.4, 0), ('win', -2.9, 1.0, 1.4, 1.0)]),
      (-1, -.6, 5.0, 4.6, PLAS, '#c79a86', [('win', 1.0, 1.0, 1.4, 1.0), ('door', 3.4, 1.2, 2.4, 0)]),
      (-1, 5.0, 12.4, 5.2, STONE, '#efe0c0', [('win', 6.3, .95, 1.3, 1.5), ('arch', 9.0, 2.2, 3.1, 0), ('win', 11.5, .95, 1.3, 1.5)]),
      (-1, 12.4, 18.0, 4.2, PLAS, '#a8b5a4', [('win', 14.0, 1.0, 1.4, 1.0), ('door', 16.3, 1.2, 2.4, 0)]),
      (1, -8, .8, 4.4, PLAS, '#b6bfb2', [('win', -5.2, 1.0, 1.4, 1.0), ('door', -2.2, 1.25, 2.4, 0)]),
      (1, .8, 7.2, 4.0, PLAS, '#e2cb98', [('door', 2.4, 1.2, 2.4, 0), ('win', 5.2, 1.05, 1.45, 1.0)]),
      (1, 7.2, 13.0, 4.7, PLAS, '#e4dccb', [('win', 8.9, 1.0, 1.4, 1.0), ('door', 11.4, 1.2, 2.4, 0)]),
      (1, 13.0, 18.0, 4.1, PLAS, '#cda06c', [('win', 17.0, .9, 1.35, 1.0)])]
for side, a, b, h, lay, tint, holes in Hs: front(side, a, b, h, lay, tint, holes); roof(side, a, b, h)
# ---------- the city wall and its gate ----------
wall((-14, G0, 0), 0, 28, 4.9, [(14, 3.5, 3.75, 0, True)], STONE, '#e4d3ae', G1 - G0, trim='#efe0c0')
for i in range(20):
    x = -13.9 + i * 1.42; box((x, G0 - .06, 4.9), (x + .86, G0 + .34, 5.6), STONE, shade('#e0cfa9', rnd.uniform(.9, 1.06)), skip='b')
box((-14, G0 - .10, 4.72), (14, G0, 4.9), STONE, '#efe0c0'); box((-14, G1, 4.72), (14, G1 + .10, 4.9), STONE, '#efe0c0')
for s in (-1, 1):                                                                   # buttresses outside
    a, b = sorted((s * 2.6, s * 3.7)); box((a, G1, 0), (b, G1 + .7, 3.9), STONE, '#d8c69f', skip='b')
# ---------- outside: a dirt road through land that belonged to many ----------
px = lambda y: .30 * math.sin((y - 20) * .19); wd = 1.7; BR = '#c9a47a'; GN = '#8fbf6c'
for i in range(20):
    a, b = YE + i * 1.6, YE + (i + 1) * 1.6
    for j in range(4): u0, u1 = -wd + j * wd / 2, -wd + (j + 1) * wd / 2; z = lambda u: .035 * (1 - (u / wd) ** 2); quad([(px(a) + u0, a, z(u0)), (px(a) + u1, a, z(u1)), (px(b) + u1, b, z(u1)), (px(b) + u0, b, z(u0))], EARTH, BR, 10)
    for s in (-1, 1):
        for k, w in enumerate((1.6, 2.4, 3.2)):
            e = wd + (0, 1.6, 4.0)[k]; q = [(px(a) + s * e, a, 0), (px(a) + s * (e + w), a, .01), (px(b) + s * (e + w), b, .01), (px(b) + s * e, b, 0)]; quad(q if s > 0 else q[::-1], EARTH, shade(GN, (.86, 1, 1.05)[k]), 6)
        ground(*((8.6, 60) if s > 0 else (-60, -8.6)), a, b, -.02, EARTH, '#8cbc6e', 26)
ground(-60, 60, YE + 32, 130, -.05, EARTH, '#88b46c', 40)
# ---------- 1: the keys of the city, on a stand at the big door ----------
box((-3.52, 8.30, .155), (-2.98, 8.86, 1.02), WOOD, '#7a4a2c', 60, skip='b'); box((-3.57, 8.25, 1.02), (-2.93, 8.91, 1.07), WOOD, '#96623c', 90)
KZ = 1.07; lathe((-3.25, 8.58, KZ), [(.001, .010), (.21, .010), (.245, .032), (.25, .030), (.215, 0), (.001, 0)], FLAT, '#c9ccd0', 210, 30)      # a silver tray
lathe((-3.25, 8.58, KZ + .010), [(.18, 0), (.185, .022), (.15, .045), (.001, .052)], FLAT, '#8c2f2a', 14, 24, True)                                 # a small cushion
def key(o, rot, l=.25, c='#5c5046'):
    with at(o, rot):
        pipe([(0, 0, 0), (0, l, 0)], .0085, FLAT, c, 170, 8, True); pipe([(.036 * math.cos(a), -.034 + .036 * math.sin(a), 0) for a in np.linspace(0, 2 * math.pi, 17)], .0085, FLAT, c, 170, 7)
        lathe((0, 0, -.012), [(.001, 0), (.016, 0), (.016, .024), (.001, .024)], FLAT, c, 170, 10)
        for u, w in ((.72, .050), (.86, .058)): box((.004, l * u, -.006), (w, l * u + .022, .006), FLAT, c, 170)
key((-3.31, 8.50, KZ + .068), 16); key((-3.21, 8.49, KZ + .080), -14, .27, '#6f5c44')
barrel((-3.40, 9.75, .155), .80, .27); crate((-3.42, 6.4, .155), .46)
# ---------- 2: a hat and a hoe under a palm ----------
box((2.98, 13.55, .15), (3.70, 15.85, .60), STONE, '#d8c8a4', 10, skip='bt'); box((3.04, 13.61, .50), (3.66, 15.79, .56), EARTH, '#8a6848', 0, skip='b')
for u, v in (((2.98, 13.55), (3.70, 13.61)), ((2.98, 15.79), (3.70, 15.85)), ((2.98, 13.61), (3.04, 15.79)), ((3.66, 13.61), (3.70, 15.79))): box((*u, .60 - .001), (*v, .62), STONE, '#efe0c0', 10)
pipe([(3.38, 13.95, .5), (3.33, 13.97, 2.6), (3.18, 13.95, 5.3)], lambda u: .10 - .03 * u, BARK, '#a89a82', 0, 9); palms.append((3.18, 13.95, 5.3, .8))
box((3.02, 14.55, .56), (3.42, 15.20, .76), WOOD, '#b98a58', 20)                    # a plank to sit on
prop('fishermans_hat', (3.20, 14.86, .76), 60, .19, tris=1000, tint='#e6cd94')
pipe([(3.14, 15.32, .155 + .42), (3.44, 15.52, 1.30), (3.70, 15.70, 1.96)], .018, WOOD, '#b58a5a', 60, 8)
with at((3.12, 15.30, .60), 30): box((-.10, -.012, -.02), (.10, .012, .17), FLAT, '#5a5650', 120)                                                      # the blade of the hoe
leafy((3.42, 15.60, .70), .17, '#5f8a3c', 60, .10, .8, 3)
# ---------- 3: stakes and a line across a field that was common ----------
for i, x in enumerate((-2.15, -3.35, -4.55, -5.75, -6.95, -8.15)):
    y = 24.9 + .10 * i; pipe([(x, y, -.1), (x + rnd.uniform(-.02, .02), y, 1.0 if i else 1.34)], .04 if i else .058, WOOD, '#c49a68', 20, 7, True); box((x - .042, y - .042, .80), (x + .042, y + .042, .87), FLAT, '#a63a2c', 20)
for a, b, i in ((-2.15, -3.35, 0), (-3.35, -4.55, 1), (-4.55, -5.75, 2), (-5.75, -6.95, 3), (-6.95, -8.15, 4)): pipe([(a + (b - a) * t, 24.9 + .1 * (i + t), .74 - .10 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 9)], .009, FLAT, '#d9c59a', 10, 5)
box((-2.42, 24.80, 1.02), (-1.88, 24.84, 1.44), WOOD, '#a97c4e', 20, True); sheet('acciones', (-2.15, 24.792, 1.23), .44, .34, 's', 0, 0)
prop('tree_stump_01', (-3.15, 23.9, 0), 0, .42, tris=700); prop('wooden_bucket_01', (-3.9, 25.9, 0), 20, .32, tris=800)
# ---------- 4: the notary's table, on the porch of a palm-board house ----------
F4 = .22; BX = 4.7
box((2.35, 27.2, 0), (8.6, 33.0, F4), STONE, '#cfbd96', 10, skip='b')
wall((BX, 33.0, F4), -90, 5.8, 2.7, [(1.3, 1.0, 1.2, .95, False, 'dark'), (3.6, 1.05, 2.1, 0, False, 'door')], WOOD, '#ecdcb6', .12, trim='#8a6a46', turn=True)
wall((BX, 27.2, F4), 0, 3.9, 2.7, [], WOOD, '#e2d0a8', .12, turn=True); wall((8.6, 33.0, F4), 180, 3.9, 2.7, [], WOOD, '#e2d0a8', .12, turn=True)
for y in (27.4, 30.1, 32.8): pipe([(2.55, y, F4), (2.55, y, 2.62)], .055, WOOD, '#a98457', 10, 8)
box((2.47, 27.1, 2.56), (2.63, 33.1, 2.68), WOOD, '#8f6c45', 10)
def thatch(a, b, c, d, seed):                                                       # a roof of palm leaves, row on row
    a, b, c, d = [np.array(q, float) for q in (a, b, c, d)]; q = random.Random(seed); quad([a, b, c, d], EARTH, '#9c8557'); quad([d - [0, 0, .08], c - [0, 0, .08], b - [0, 0, .08], a - [0, 0, .08]], WOOD, '#7a5f3e'); nn = unit(np.cross(b - a, d - a)); up = unit(d - a)
    for r in range(9):
        u = r / 9; l, m = a + (d - a) * u, b + (c - b) * u; n = int(np.linalg.norm(m - l) / .20)
        for i in range(n): p = l + (m - l) * ((i + q.random()) / n) + nn * .02; w = unit(m - l) * .13; e = p + up * .75 + nn * .07; t = p - up * .10 + unit(m - l) * q.uniform(-.06, .06); quad([t - w * .7, t + w * .7, e + w, e - w], FLAT, shade('#b89c66', q.uniform(.72, 1.16)), 6, ns=[unit(nn + [0, 0, .3])] * 4)
thatch((2.15, 26.8, 2.55), (2.15, 33.4, 2.55), (6.6, 33.4, 4.7), (6.6, 26.8, 4.7), 4); thatch((9.0, 33.4, 2.75), (9.0, 26.8, 2.75), (6.6, 26.8, 4.7), (6.6, 33.4, 4.7), 5)
for yy, k in ((27.2, 1), (33.0, -1)): q = [(BX, yy, 2.9), (8.6, yy, 2.9), (6.6, yy, 4.6)]; quad(q if k > 0 else q[::-1], WOOD, '#e2d0a8')
table((3.35, 30.95, F4), .78, 1.5, .76, '#a8744a', 0); T4 = F4 + .76
sheet('acte', (3.20, 30.66, T4 + .006), .36, .48, 'up', 80, 0); sheet('acta', (3.28, 31.18, T4 + .006), .36, .48, 'up', 96, 0)
lathe((3.52, 30.93, T4), [(.045, 0), (.05, .02), (.04, .055), (.018, .062), (.018, .07)], FLAT, '#23252b', 190, 16, True)
pipe([(3.52, 30.93, T4 + .05), (3.56, 30.99, T4 + .19), (3.62, 31.06, T4 + .31)], .003, FLAT, '#efe6d2', 40, 5)
for i in range(9):
    u = .30 + i * .075; p = np.array([3.52 + .10 * u, 30.93 + .13 * u, T4 + .05 + .26 * u]); w = .030 * math.sin(math.pi * min(1, (i + 1) / 10)) + .006
    for s in (-1, 1): q = [p, p + [.012, .015, .032], p + [.012 - s * w * .8, .015 + s * w * .7, .040], p + [-s * w * .8, s * w * .7, .012]]; quad(q, FLAT, '#f3ecda', 20); quad(q[::-1], FLAT, '#f3ecda', 20)
prop('painted_wooden_chair_02', (4.12, 30.9, F4), -90, .92, tris=900, tint='#b58a5a')
# ---------- 5: the window with a candle, at dusk ----------
box((-X - .02, 34.4, 0), (-X + .55, 41.2, .155), STONE, '#c2b28f', 10, skip='b')
front(-1, 34.4, 41.2, 4.1, PLAS, '#d8c39a', [('door', 35.7, 1.15, 2.35, 0), ('open', 38.5, 1.7, 1.9, .95)]); roof(-1, 34.4, 41.2, 4.1)
for yy, k in ((34.4, 1), (41.2, -1)): q = [(-9, yy, 0), (-X, yy, 0), (-X, yy, 4.1), (-9, yy, 5.4)]; quad(q if k > 0 else q[::-1], PLAS, '#d0ba90')
xb = -X - .34; quad([(xb - 2.2, 36.8, 0), (xb - 2.2, 40.2, 0), (xb - 2.2, 40.2, 3.9), (xb - 2.2, 36.8, 3.9)], PLAS, '#b98a5c')
for yy, f in ((36.8, 1), (40.2, -1)): q = [(xb, yy, 0), (xb - 2.2, yy, 0), (xb - 2.2, yy, 3.9), (xb, yy, 3.9)]; quad(q if f > 0 else q[::-1], PLAS, '#a97c54')
quad([(xb, 36.8, 3.9), (xb, 40.2, 3.9), (xb - 2.2, 40.2, 3.9), (xb - 2.2, 36.8, 3.9)], WOOD, '#7a5a3c'); quad([(xb, 36.8, .2), (xb - 2.2, 36.8, .2), (xb - 2.2, 40.2, .2), (xb, 40.2, .2)], WOOD, '#7a5a3c')
for yy, r in ((37.6, 80), (38.55, 92), (39.5, 104)): prop('painted_wooden_chair_02', (xb - 1.35, yy, .2), r, .98, tris=600, tint='#8a6038')
for d in (-1, 1): yy = 38.5 + d * .85; a, b = sorted((yy + d * .02, yy + d * .82)); planks(-1, -X + .02, a, b, .98, 2.05, '#6b5a48', 5, .04); [box((-X + .06, a + .02, z), (-X + .085, b - .02, z + .09), WOOD, '#5a4a3a', 30) for z in (1.12, 1.8)]
SX = -X - .10; sheet('juramento', (SX - .01, 38.62, .956), .30, .38, 'up', 90, 0)
lathe((SX, 38.05, .95), [(.055, 0), (.06, .012), (.02, .02), (.016, .07), (.03, .085), (.03, .095)], FLAT, '#a8803a', 170, 14); lathe((SX, 38.05, 1.045), [(.013, 0), (.013, .13), (.002, .132)], FLAT, '#f2e8cd', 40, 8)
glows.append([SX, 38.05, 1.205, .42, 3]); lamps += [((3.2, 29.6, 2.3), 16, .3), ((SX, 38.05, 1.26), 15, .03), ((xb - 1.1, 38.5, 2.4), 22, .25)]
for i, (x, y) in enumerate(((7.4, 23.2), (8.3, 26.4), (-9.4, 33.5), (7.8, 41.2), (8.6, 42.6))): grown('platano', (x, y, 0), .95 + .12 * (i % 3), i * 1.3, (.9, .95, .8))   # plantains, as in every yard
# ---------- what grows and what stands far off ----------
tree((6.4, 24.0, 0), 4.6, 2.0, '#4f7f35', 1); tree((-7.4, 29.5, 0), 5.0, 2.2, '#4a7a35', 2); tree((5.8, 37.5, 0), 4.4, 1.9, '#5d8a3c', 3); tree((-9.5, 45, 0), 5.0, 2.2, '#4f7f35', 4)
for x, y, s in ((9.8, 27, 1.1), (-10.5, 24, 1.2), (8.4, 43, 1.0), (4.6, 47.5, 1.05), (-5.2, 47.5, 1.1), (-13, 38, 1.15), (13, 35, 1.2)): palms.append((x, y, 6.6 * s, s)); pipe([(x, y, -.2), (x + .15, y, 3), (x, y, 6.6 * s)], lambda u: .2 * (1.2 - .5 * u), BARK, '#a89a82', 0, 9)
for i, (x, y, r) in enumerate(((-2.7, 21.6, .5), (3.2, 22.4, .5), (3.0, 25.9, .42), (-3.0, 28.4, .55), (-2.8, 32.2, .5), (2.9, 35.0, .55), (3.4, 40.6, .6), (-2.6, 43.4, .5), (2.6, 44.6, .5))): leafy((x, y, r * .6), r, '#5f8a3c', 130, .13, .85, i)
grass(-4.4, -1.9, 21.6, 34, 330); grass(1.9, 3.4, 21.6, 27, 130); grass(1.9, 4.4, 33.6, 45, 230); grass(-3.0, -1.9, 41.4, 46, 60); grass(-9, -4.4, 21.6, 30, 240, h=.24)
stop(0, 0, None, (-3.42, 6.4, .53))
stop(6.7, .4, (-3.25, 8.58, 1.16), (-3.40, 9.75, .955))
stop(12.6, -.3, (3.22, 14.90, .90), (3.34, 15.82, .62))
stop(22.6, .5, (-2.15, 24.79, 1.22), (-3.15, 23.9, .42))
stop(28.9, -.4, (3.24, 30.92, T4 + .04), (3.42, 31.52, T4))
stop(36.4, .2, (SX, 38.45, 1.10), (-X + .06, 39.16, .95))
run('ocupacion-haitiana')
