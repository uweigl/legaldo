"""The entrance hall of the museum: a long bright room with cement tiles, a skylight, and one door for each of the nine eras.
The doors themselves are puerta.bin, set by the browser where `portals` says (camino-eras.js draws what is behind each)."""
from kit import *
rnd.seed(8)
mats(ground=('mosaico', 1.7, .5, 1), stone=('stone', 2.2, 1.0), plas=('plas', 3.4, .35), tile=('slab', 1.8, .8), wood=('planks', 1.5, 1.1))
H, W, Y0, Y1 = 4.9, 4.3, -5.0, 38.4; WALL, TRIM, DADO, LEAF = '#efe4cb', '#e3cfa2', '#5f7f6e', '#4f7f3c'
ST.update(desgaste=.10, sun=(-.42, .30, -.86), soft=1.4, roofs=False, bounce=4, blur=1.6, fill=.34, areaI=1.35); FAR[0] = lambda p, lay: .3 if p[:, 2].min() > 4.4 or p[:, 1].max() < -1 else 1.0
for y in np.arange(Y0, Y1, 2.5): [quad([(-W + j * 2.15, y, 0), (-W + (j + 1) * 2.15, y, 0), (-W + (j + 1) * 2.15, y + 2.5, 0), (-W + j * 2.15, y + 2.5, 0)], COB, '#ffffff', 170) for j in range(4)]
# ---------- walls, ceiling, and the strip of sky down the middle ----------
wall((-W, Y0, 0), 90, Y1 - Y0, H, [], PLAS, WALL, .3, dado=(1.0, DADO), both=False); wall((W, Y1, 0), -90, Y1 - Y0, H, [], PLAS, WALL, .3, dado=(1.0, DADO), both=False)
wall((W, Y0, 0), 180, 2 * W, H, [(W, 2.6, 3.4, 0, True, 'dark')], PLAS, WALL, .3, dado=(1.0, DADO), trim=TRIM, both=False)
wall((-W, Y1, 0), 0, 2 * W, H, [(W, 3.6, 3.7, .55, True)], PLAS, WALL, .4, trim=TRIM)
SK = 1.35
for y in np.arange(Y0, Y1, 2.5):
    for s in (-1, 1): a, b = sorted((s * SK, s * W)); quad([(a, y, H), (a, y + 2.5, H), (b, y + 2.5, H), (b, y, H)], PLAS, '#f4ecd8')
for s in (-1, 1): a, b = sorted((s * SK, s * (SK + .16))); box((a, Y0, H - .22), (b, Y1, H + .5), WOOD, '#a8744a', 40); box((s * W - (0 if s < 0 else .05), Y0, 1.0), (s * W + (.05 if s < 0 else 0), Y1, 1.08), WOOD, '#8a5a34', 60); box((s * W - (0 if s < 0 else .04), Y0, 0), (s * W + (.04 if s < 0 else 0), Y1, .18), WOOD, '#6a4326', 60)
for y in np.arange(Y0 + 1.25, Y1, 2.5): box((-SK, y - .05, H + .12), (SK, y + .05, H + .26), WOOD, '#a8744a', 30)
for y in np.arange(Y0 + 2.5, Y1, 5.0): [box((min(s * SK, s * W), y - .13, H - .30), (max(s * SK, s * W), y + .13, H), WOOD, '#8a5a34', 30, skip='t') for s in (-1, 1)]
ST['area'] = [((0, y, H + .3), 2.4, 4.6, (0, 0, -1)) for y in np.arange(Y0 + 2.5, Y1, 5)] + [((0, Y1 - .1, 2.4), 3.2, 3.2, (0, -1, -.1))]
# ---------- the nine doors: each in a wall of its own, turned to who comes in ----------
DOORS = []; A = 42; PW = 3.3; ca, sa = math.cos(math.radians(A)), math.sin(math.radians(A))
for i in range(9):
    s = -1 if i % 2 == 0 else 1; y = 4.6 + i * 3.4                                     # where its wall leaves the long one
    if s < 0: o, rot = (-W, y, 0), A
    else: o, rot = (W - PW * ca, y + PW * sa, 0), -A
    col = ('#c4bda9', '#e2c48c', '#cfae86', '#b9b49a', '#c9b06a', '#a9b98c', '#8fb0a4', '#d8b98a', '#cf9a72')[i]
    wall(o, rot, PW, 3.95, [(PW / 2, 1.9, 2.72, 0)], PLAS, col, .16, dado=None)
    with at(o, rot): box((-.02, -.05, 3.95), (PW + .05, .21, 4.10), STONE, TRIM, 20); box((0, -.03, 0), (PW / 2 - 1.25, 0, .2), WOOD, '#6a4326', 50); box((PW / 2 + 1.25, -.03, 0), (PW, 0, .2), WOOD, '#6a4326', 50); quad([(PW / 2 - 1.0, .18, 0), (PW / 2 + 1.0, .18, 0), (PW / 2 + 1.0, .18, 2.75), (PW / 2 - 1.0, .18, 2.75)], FLAT, '#2a2119')
    e = (o[0] + PW * ca, o[1] + PW * sa) if s < 0 else (o[0], o[1])                     # its free edge goes back to the long wall
    if s < 0: wall((e[0], e[1] + .11, 0), 180, e[0] + W, 3.95, [], PLAS, WALL, .1, both=True)
    else: wall((W, e[1] + .11, 0), 180, W - e[0], 3.95, [], PLAS, WALL, .1, both=True)
    m = (o[0] + PW / 2 * ca, o[1] + PW / 2 * sa * (1 if s < 0 else -1)); nx, ny = (sa, -ca) if s < 0 else (-sa, -ca); DOORS.append((m, (nx, ny), -s * A, s))
    lx, ly = m[0] + nx * .42, m[1] + ny * .42; lathe((lx, ly, 3.62), [(.001, .10), (.05, .10), (.11, 0), (.10, 0), (.001, .05)], FLAT, '#b08d3f', 150, 16); pipe([(lx, ly, 3.72), (lx - nx * .2, ly - ny * .2, 3.86), (lx - nx * .42, ly - ny * .42, 3.80)], .012, FLAT, '#b08d3f', 120, 6); glows.append([lx, ly, 3.60, .26, i]); lamps.append(((lx, ly, 3.52), 15, .08))
    # the alcove across the way: a palm or a bench
    ax = -s * (W - .62)
    if i in (2, 3, 6, 7): lathe((ax, y + 1.7, 0), [(.24, 0), (.32, .36), (.36, .54), (.31, .54), (.30, .47), (.001, .47)], TILE, ('#c9774a', '#3f6e5b')[i % 2], 60, 22, True); leafy((ax, y + 1.7, 1.12), .58, LEAF, 170, .17, 1.35, i)
# ---------- the desk, with the bell, the visitors' book and the plans ----------
with at((1.55, 3.0, 0), -24):
    box((-.95, -.32, 0), (.95, .32, 1.0), WOOD, '#9a6238', 70); box((-1.02, -.39, 1.0), (1.02, .39, 1.06), WOOD, '#7a4a28', 120)
    for k in range(4): x = -.70 + k * .465; box((x - .19, -.335, .14), (x + .19, -.32, .86), WOOD, '#b27a4a', 60, True)
    box((-1.0, -.35, 0), (1.0, .35, .09), WOOD, '#5e3a20', 50)
    lathe((-.10, -.18, 1.06), [(.062, 0), (.062, .012), (.054, .014), (.050, .034), (.030, .052), (.008, .058), (.008, .070), (.001, .072)], FLAT, '#d1a23c', 220, 22, True)
sheet('libro', (1.12, 2.93, 1.072), .52, .36, 'up', -24); sheet('plano', (2.18, 2.42, 1.068), .30, .40, 'up', -30)
prop('potted_plant_01', (-3.3, 1.2, 0), 20, 1.25, tris=2200)
# ---------- benches down the middle light, and the far window ----------
for x, y, r in ((-3.35, 3.0, 90),): prop('painted_wooden_bench', (x, y, 0), r, .82, tris=700)
for x in (-3.3, 3.3): lathe((x, Y1 - 1.6, 0), [(.30, 0), (.40, .42), (.44, .62), (.38, .62), (.36, .54), (.001, .54)], TILE, '#c9774a', 60, 24, True); leafy((x, Y1 - 1.6, 1.45), .78, LEAF, 240, .2, 1.5, int(x * 3))
for i, x in enumerate((-5.5, 5.0, .8, -1.9, 9)): palms.append((x, 46.4 + 3 * (i % 3), 6.2 + i * .4, 1.1)); pipe([(x, 46.4 + 3 * (i % 3), -.4), (x + .15, 46.4 + 3 * (i % 3), 3), (x, 46.4 + 3 * (i % 3), 6.2 + i * .4)], lambda u: .2 * (1.2 - .5 * u), BARK, '#a89a82', 0, 9)
ground(-30, 30, Y1 + .4, 90, -.25, FLAT, '#a9b878', 12)
sheet('museo', (0, Y1 - .02, 4.55), 4.6, .42, 's')
# ---------- where one stands ----------
stop(0, 0, None, (.98, 2.86, 1.06), .5)
for (mx, my), (nx, ny), rot, s in DOORS:
    d = 3.35; x, y = mx + nx * d, my + ny * d; jx = 1.52                               # Leo lands on the stone by the hinge, on the inner side
    k = -s; stop(round(y, 2), round(x, 2), (mx + nx * .1, my + ny * .1, 1.38), (mx + 1.54 * ca, my + 1.54 * sa * (1 if s < 0 else -1), 1.0), .4)
ST['portals'] = [[mx + nx * .10, my + ny * .10, 0, math.radians(rot)] for (mx, my), _, rot, _ in DOORS]
print([(q['s'], q['x']) for q in STOPS])
run('vestibulo')
