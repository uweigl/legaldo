"""Today: a rooftop at dusk, the city with its lights on and the sea behind."""
from kit import *
rnd.seed(2026)
mats(ground=('slab', 1.6, 1.4, 0), stone=('block', 1.6, 2.0), plas=('conc', 3.0, 1.0), tile=('iron', 1.1, 2.4), earth=('sand', 6.0, 1.0), wood=('planks', 1.5, 1.3))
ST.update(sun=(-.5, .5, -.7), roofs=False, water=(-160, -300, 160, -95, -17)); CON = PLAS; Z0 = -17
FAR[0] = lambda p, lay: .03 if lay == EARTH else .25 if p[:, 2].max() < -.6 or abs(p[:, 0]).min() > 5.2 or p[:, 1].min() > 41 or p[:, 1].max() < -4.6 else 1.0
W, YA, YB = 4.6, -4.0, 39.6
ground(-W, W, YA, YB, 0, COB, '#d8b59a', 2.3, 40); [ground(a, b, c, d, Z0, EARTH, '#4a4a4c', 60) for a, b, c, d in ((-160, 160, -90, 95),)]
# ---------- the parapet, the stair hut, the water tank ----------
for s in (-1, 1): box((s * W - (.18 if s < 0 else 0), YA, -17), (s * W + (0 if s < 0 else .18), YB, .95), CON, '#e9dfcb', skip='b'); box((s * W - (.24 if s < 0 else .06), YA, .95), (s * W + (.06 if s < 0 else .24), YB, 1.03), CON, '#d3c6ac', 20)
for y in (YA, YB): box((-W, y - (.18 if y < 0 else 0), -17), (W, y + (0 if y < 0 else .18), .95), CON, '#e9dfcb', skip='b'); box((-W, y - (.24 if y < 0 else .06), .95), (W, y + (.06 if y < 0 else .24), 1.03), CON, '#d3c6ac', 20)
wall((-W + .1, -1.6, 0), 0, 2.6, 2.6, [], CON, '#d9a28a', .15); wall((-W + 2.7, -4, 0), 90, 2.4, 2.6, [(1.2, 1.0, 2.1, 0, False, 'door')], CON, '#d9a28a', .15, trim='#8fb8c9'); box((-W, -4, 2.6), (-W + 2.9, -1.4, 2.76), CON, '#cdbfa6')
def tank(x, y, z=0, r=.75, h=1.5): lathe((x, y, z), [(r, 0), (r, .1), (r * .97, .13), (r * .97, h * .3), (r, h * .32), (r, h * .36), (r * .97, h * .38), (r * .97, h * .62), (r, h * .64), (r, h * .68), (r * .97, h * .7), (r * .95, h * .82), (r * .5, h * .98), (r * .28, h), (r * .28, h * 1.05), (.001, h * 1.06)], FLAT, '#23272c', 90, 26)
box((2.3, .2, 0), (4.3, 2.2, .5), STONE, '#cfcac0', skip='b'); tank(3.3, 1.2, .5); pipe([(3.3, 2.0, .6), (3.3, 2.5, .6), (3.3, 2.5, .04), (4.5, 2.6, .04)], .02, FLAT, '#d9d6cc', 60, 6)
for y in (3.0, 4.4):
    with at((-4.15, y, 0), 90):
        box((-.42, -.17, .08), (.42, .17, .72), FLAT, '#d9d6cc', 60); [box((x - .03, -.2, 0), (x + .03, .2, .08), FLAT, '#6b665c') for x in (-.3, .3)]; box((.24, -.175, .12), (.40, -.17, .68), FLAT, '#c4c0b4', 40); quad([(-.08 + .27 * math.cos(a) - .02, -.172, .40 + .27 * math.sin(a)) for a in np.linspace(0, 6.283, 25)[:-1]], FLAT, '#17181b'); [pipe([(-.10 + r * math.cos(a), -.18, .40 + r * math.sin(a)) for a in np.linspace(0, 6.283, 25)], .005, FLAT, '#8b8680', 90, 4) for r in (.06, .11, .16, .21, .26)]; [pipe([(-.10, -.176, .40), (-.10 + .27 * math.cos(a), -.176, .40 + .27 * math.sin(a))], .005, FLAT, '#8b8680', 90, 4) for a in np.linspace(0, 6.283, 9)[:-1]]
# 1: a bin for each thing
for i, (c, n) in enumerate((('#2468a8', 'papel'), ('#d9a21b', 'plastico'), ('#2f7d46', 'organico'))):
    x, y = 4.05, 8.0 + i * .74; b = len(P)
    with at((x, y, .06), -90):
        w0, w1, d0, d1, h = .22, .28, .22, .29, .84; lo = [(-w0, -d0), (w0, -d0), (w0, d0), (-w0, d0)]; hi = [(-w1, -d1), (w1, -d1), (w1, d1), (-w1, d1)]
        for k in range(4): a, e = lo[k], lo[(k + 1) % 4]; f, g = hi[(k + 1) % 4], hi[k]; quad([(*a, 0), (*e, 0), (*f, h), (*g, h)], FLAT, c, 90)
        box((-.31, -.33, h), (.31, .31, h + .05), FLAT, shade(c, 1.15), 110); box((-.25, -.2, h + .05), (.25, .24, h + .08), FLAT, shade(c, 1.1), 110); pipe([(-.24, .30, .02), (.24, .30, .02)], .06, FLAT, '#17181b', 60, 12)
    sheet(n, (x - .287, y, .56), .34, .136, 'w', 0, .12)
# 2: a ball, a swing made of a tyre's place: first, play
ball((-2.6, 15.4, 0), .115)
for y in (16.4, 18.0): [pipe([(-3.9 + s * .62, y, 0), (-3.9, y, 1.95)], .03, FLAT, '#c8322a', 90, 8) for s in (-1, 1)]
pipe([(-3.9, 16.3, 1.95), (-3.9, 18.1, 1.95)], .035, FLAT, '#c8322a', 90, 8); [pipe([(-3.9, 17.2 + s * .22, 1.95), (-3.84, 17.2 + s * .22, .45)], .008, FLAT, '#c9b48c', 60, 4) for s in (-1, 1)]; box((-3.96, 16.94, .42), (-3.72, 17.46, .455), FLAT, '#2a5fa8', 90); prop('rubber_duck_toy', (-3.3, 15.0, 0), 60, .13, tris=700)
# 3: the Constitution of 2024, on its stand by a string of lights
table((3.6, 22.4, 0), .7, 1.3, .92, '#d9b27c', 0); tome((3.5, 22.3, .92), .25, .35, .06, '#1c3f73', -90, True); sheet('const1', (3.5, 22.3 + .135, .974), .225, .335, 'up', -90, .35); sheet('const2', (3.5, 22.3 - .135, .974), .225, .335, 'up', -90, .35); lantern((3.75, 22.9, .945), 0, 3, 16, .85)
# 4: a key on a contract
prop('small_wooden_table_01', (-3.4, 28.4, 0), 90, .70, tris=700); sheet('contrato', (-3.35, 28.35, .708), .32, .43, 'up', 84, .25); lamps.append(((-3.3, 28.5, 1.6), 10, .1))
with at((-3.2, 28.62, .716), 120): pipe([(.032 * math.cos(a), .032 * math.sin(a), .006) for a in np.linspace(0, 6.283, 19)], .007, FLAT, '#d1a23c', 210, 7); pipe([(.036, 0, .006), (.15, 0, .006)], .007, FLAT, '#d1a23c', 210, 7, True); box((.115, -.036, 0), (.126, 0, .012), FLAT, '#d1a23c', 210); box((.137, -.04, 0), (.147, 0, .012), FLAT, '#d1a23c', 210); pipe([(-.04 + .03 * math.cos(a), .02 + .03 * math.sin(a), .008) for a in np.linspace(0, 6.283, 15)], .003, FLAT, '#c9ced2', 210, 5); box((-.13, .0, 0), (-.05, .05, .01), FLAT, '#c8322a', 90)
prop('plastic_monobloc_chair_01', (-3.3, 29.7, 0), 160, .84, tris=900); prop('plastic_monobloc_chair_01', (-2.5, 27.3, 0), -30, .84, tris=900)
# 5: the phone, on the edge, the whole city behind it
box((-.75, 38.55, 0), (.95, 39.35, .88), WOOD, '#c9a06c', 40); box((-.82, 38.48, .88), (1.02, 39.42, .93), WOOD, '#d9b27c', 60)
with at((.16, 38.86, .93), 0):
    t = 0; c, s2 = math.cos(t), math.sin(t); f = lambda x, y, z: (x, y * c + z * s2, z * c - y * s2 + .012); lo, hi = (-.098, -.007, 0), (.098, .007, .40); b = len(P); box(lo, hi, FLAT, '#17181b', 190)
    for i in range(b, len(P)): P[i] = np.array(f(*P[i]))
    box((-.05, .02, 0), (.05, .05, .06), FLAT, '#c9a06c', 60)
sheet('telefono', (.16, 38.852, 1.142), .178, .374, 's', 0, 1.0); lamps.append(((.1, 38.5, 1.3), 5, .12)); prop('ceramic_pot', (.75, 39.0, .93), 0, .16, tris=500); leafy((.75, 39.0, 1.18), .15, '#4f8a3c', 90, .06, 1, 3)
# strings of bulbs, plants along the wall, chairs, an antenna
def bulbs(a, b, n, sag, g):
    a, b = np.array(a, float), np.array(b, float); f = lambda t: a + (b - a) * t - [0, 0, sag * math.sin(math.pi * t)]; pipe([f(t) for t in np.linspace(0, 1, 15)], .006, FLAT, '#17181b', 0, 4)
    for i in range(n):
        p = f((i + .5) / n); lathe(p - [0, 0, .085], [(.001, 0), (.022, .012), (.027, .035), (.012, .065)], GLOW, '#ffd58a', 0, 9); lathe(p - [0, 0, .025], [(.013, 0), (.013, .025)], FLAT, '#17181b', 0, 7); glows.append([*(p - [0, 0, .05]), .22, 5 + g]); i % 2 or lamps.append((tuple(p - [0, 0, .16]), 5, .04))
PO = [(-4.45, 6.0), (4.45, 12.6), (-4.45, 19.4), (4.45, 26.0), (-4.45, 32.6), (4.45, 39.0)]
for x, y in PO: pipe([(x, y, 0), (x, y, 3.05)], .03, FLAT, '#2b2f33', 60, 7)
for i in range(5): bulbs((*PO[i], 3.0), (*PO[i + 1], 3.0), 9, .45, i)
for x, y, r, c in ((-4.1, 9.4, .5, '#4f8a3c'), (-4.1, 11.2, .42, '#c0406a'), (4.1, 14.6, .5, '#4f8a3c'), (4.1, 17.4, .46, '#e0a83c'), (-4.1, 21.8, .5, '#5d9a3c'), (-4.1, 24.2, .42, '#c0406a'), (4.1, 28.8, .5, '#4f8a3c'), (4.1, 31.4, .46, '#5d9a3c'), (-4.0, 34.6, .55, '#4f8a3c'), (4.0, 36.8, .45, '#c0406a')): lathe((x, y, 0), [(.19, 0), (.25, .30), (.28, .42), (.24, .42), (.23, .37), (.001, .37)], FLAT, '#b8623c', 10, 18, True); leafy((x, y, .42 + r * .8), r, c, 190, .13, 1.1, int(y * 3))
prop('mid_century_lounge_chair', (3.3, 33.6, 0), -120, .8, tris=1200); lathe((2.6, 34.6, 0), [(.20, 0), (.20, .02), (.03, .04), (.03, .42), (.32, .43), (.32, .46), (.001, .46)], FLAT, '#c9a06c', 60, 24)
# ---------- the city ----------
def house(x, y, w, d, h, seed):
    q = random.Random(seed); c = q.choice(['#b9a68c', '#a98f7c', '#8f9aa0', '#b5a59a', '#9aa392', '#a8948a']); box((x - w / 2, y - d / 2, Z0), (x + w / 2, y + d / 2, Z0 + h), CON, c, skip='b'); box((x - w / 2 - .2, y - d / 2 - .2, Z0 + h), (x + w / 2 + .2, y + d / 2 + .2, Z0 + h + .7), CON, shade(c, .9), skip='b')
    fx = -1 if x > 0 else 1; xf = x + fx * (w / 2 + .03); seen = [('y', y - d / 2 - .03)] if y > 0 else [('y', y + d / 2 + .03)]
    for z in range(int(h / 3)):
        zz = Z0 + z * 3 + 1.0
        if zz < Z0 + 3 and abs(x) < 20: pass
        for i in range(int(d / 2.6)):
            yy = y - d / 2 + 1.3 + i * 2.6; lit = q.random() < .52; u = [(xf, yy - .7, zz), (xf, yy + .7, zz), (xf, yy + .7, zz + 1.3), (xf, yy - .7, zz + 1.3)]; quad(u if fx > 0 else u[::-1], GLOW if lit else FLAT, q.choice(['#ffb45e', '#ffd08a', '#ffe2b0', '#e8b070']) if lit else '#1c2430', 120)
        for i in range(int(w / 2.6)):
            xx = x - w / 2 + 1.3 + i * 2.6; lit = q.random() < .52; yy = seen[0][1]; u = [(xx - .7, yy, zz), (xx + .7, yy, zz), (xx + .7, yy, zz + 1.3), (xx - .7, yy, zz + 1.3)]; quad(u if y > 0 else u[::-1], GLOW if lit else FLAT, q.choice(['#ffb45e', '#ffd08a', '#ffe2b0', '#e8b070']) if lit else '#1c2430', 120)
    if q.random() < .7 and Z0 + h < 3: tank(x + q.uniform(-.25, .25) * w, y + q.uniform(-.25, .25) * d, Z0 + h + .7, .8, 1.6)
k = 0
for gx in (-62, -46, -31, -16, 16, 31, 46, 62):
    for gy in range(-24, 95, 17):
        k += 1; q = random.Random(k); far = max(abs(gx), abs(gy - 15)); house(gx + q.uniform(-2, 2), gy + q.uniform(-2, 2), q.uniform(9, 12), q.uniform(9, 12.5), q.choice([9, 12, 12, 15] if abs(gx) < 20 else [12, 15, 18, 24, 33]), k)
for i, (x, y, h) in enumerate(((-6, 56, 12), (7, 60, 15), (-20, 100, 27), (-3, 98, 21), (13, 104, 30), (30, 100, 24), (-37, 104, 33), (48, 106, 27), (-9, 78, 15), (8, 80, 18), (-54, 100, 21), (22, 82, 18))): house(x, y, 11, 10, h, 200 + i)
stop(0, 0, None, (-4.15, 4.4, .72), .5); stop(6.6, .2, (3.95, 8.74, 1.10), (4.62, 9.95, 1.03)); stop(13.8, -.1, (-2.6, 15.4, .40), (-3.84, 17.2, .455)); stop(20.4, .1, (3.5, 22.3, 1.10), (3.6, 21.88, .92)); stop(26.4, -.2, (-3.25, 28.5, .84), (-3.2, 29.62, .44)); stop(36.6, .1, (.16, 38.86, 1.43), (-.45, 38.85, .93), .6)
run('hoy')
