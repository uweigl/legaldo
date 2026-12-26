"""2000-2007: a little school of painted wood, its yard, and the corner shop next door."""
from kit import *
rnd.seed(2000)
mats(ground=('sand', 3.2, 1.6, 0), stone=('stone', 2.2, 2.0), plas=('boards', 1.7, 1.5), tile=('iron', 1.1, 2.6), earth=('grass', 4.0, 1.4), wood=('planks', 1.5, 1.4))
ST.update(sun=(-.62, .36, -.60), roofs=False, door=(-.2, 42.0, 0, 0)); BO, IRON = PLAS, TILE
FAR[0] = lambda p, lay: .06 if lay == EARTH and np.ptp(p[:, 0]) > 8 else .4 if abs(p[:, 0]).min() > 8.5 or p[:, 1].min() > 46 or p[:, 2].min() > 3.8 else 1.0
ground(-3, 3, -10, 48, 0, COB, '#f0ddba', 2.0, 0, lambda x, y: .02 * math.sin(x * 1.7 + y) * (abs(x) < 2.9)); ground(3, 9, -10, 48, .01, EARTH, '#d9e29c', 3); ground(-9, -3, -10, 48, .0, EARTH, '#d9e29c', 3); [ground(a, b, c, d, -.04, EARTH, '#c4d488', 40) for a, b, c, d in ((-70, -9, -30, 120), (9, 70, -30, 120), (-9, 9, 48, 120), (-9, 9, -30, -10))]
def house(x0, x1, y0, y1, h, rise, tint, trim, holes, side, roofc, porch=0, fz=.16):
    """a wooden house beside the way; side 1 = on the right; holes in its front"""
    f = x0 if side > 0 else x1
    box((x0, y0, 0), (x1, y1, fz), STONE, '#d9c7a2', skip='b')
    wall((f, y1 if side > 0 else y0, fz), -90 if side > 0 else 90, y1 - y0, h, holes, BO, tint, .12, trim=trim); wall((x0, y0, fz), 0, x1 - x0, h, [((x1 - x0) / 2, 1.0, 1.2, .95, False, 'dark')], BO, tint, .12, trim=trim); wall((x1, y1, fz), 180, x1 - x0, h, [], BO, tint, .12)
    xm = (x0 + x1) / 2; zt = fz + h
    for yy in (y0, y1): q = [(x0, yy, zt), (x1, yy, zt), (xm, yy, zt + rise)]; quad(q if yy == y0 else q[::-1], BO, tint)
    a, b = y0 - .4, y1 + .4; k = rise / ((x1 - x0) / 2) * .4; slope((x1 + .4, a, zt - k), (x1 + .4, b, zt - k), (xm, b, zt + rise), (xm, a, zt + rise), IRON, roofc, under=(WOOD, '#c9a06c'), turn=True); slope((x0 - .4, b, zt - k), (x0 - .4, a, zt - k), (xm, a, zt + rise), (xm, b, zt + rise), IRON, roofc, under=(WOOD, '#c9a06c'), turn=True)
    for yy in (y0, y1): [box((x - .06, yy - .06, fz), (x + .06, yy + .06, zt), WOOD, trim, 20, True) for x in (x0, x1)]
# ---------- the school, along the left, with its gallery ----------
SX, SY0, SY1, FZ, PF = -5.3, 11.0, 30.0, .18, -3.0
W2 = [(2.0, 1.2, 1.3, .9, False, 'dark'), (5.0, 1.1, 2.15, 0, False, 'door'), (8.2, 1.2, 1.3, .9, False, 'dark'), (12.2, 1.2, 1.3, .9, False, 'dark'), (15.0, 1.1, 2.15, 0, False, 'door'), (17.6, 1.2, 1.3, .9, False, 'dark')]
house(-10.2, SX, SY0, SY1, 2.8, 1.5, '#f0a83c', '#f7f2e2', W2, -1, '#b5473a', fz=FZ); box((SX, SY0, 0), (PF, SY1, FZ), STONE, '#e0cda6', skip='b')
slope((PF + .4, SY0 - .3, 2.62), (PF + .4, SY1 + .3, 2.62), (SX, SY1 + .3, 2.95), (SX, SY0 - .3, 2.95), IRON, '#b5473a', under=(WOOD, '#e6c999'), turn=True)
for y in np.linspace(SY0 + .1, SY1 - .1, 8): box((PF - .1, y - .05, FZ), (PF, y + .05, 2.62), WOOD, '#f7f2e2', 30, True)
box((PF - .11, SY0, 2.48), (PF + .01, SY1, 2.62), WOOD, '#2f7fb0', 30)
for i in range(38): y = SY0 + .25 + i * .5; quad([(PF + .02, y - .25, 2.50), (PF + .02, y, 2.28), (PF + .02, y + .25, 2.50)], FLAT, ('#2f7fb0', '#f7f2e2')[i % 2], 20)
sheet('escuela', (PF + .415, 15.9, 2.86), 2.4, .36, 'e', 0, 0); box((PF + .33, 14.6, 2.66), (PF + .40, 17.2, 3.06), WOOD, '#1c4f7c', 20); sheet('letras', (SX + .02, 23.2 - 2.0, FZ + 2.45), 2.6, .325, 'e', 0, 0)
# 1: a sapling with its stake
prop('watering_can_metal_01', (2.35, 7.6, 0), 30, .36, tris=900); lathe((2.95, 8.4, -.01), [(.62, .0), (.5, .08), (.2, .10), (.01, .10)], COB, '#b08a5c', 0, 18, True); pipe([(2.95, 8.4, .05), (2.98, 8.4, .8), (2.94, 8.4, 1.35)], .022, BARK, '#8f7a5c', 0, 7); pipe([(3.12, 8.45, .0), (3.12, 8.45, 1.2)], .02, WOOD, '#c9a06c', 0, 6); [leafy((2.95 + a, 8.4 + b, 1.25 + c), .24, '#5fa03c', 90, .075, 1, 7 + i, True) for i, (a, b, c) in enumerate(((0, 0, .22), (.17, .05, .02), (-.15, -.08, .06), (.02, .14, -.12)))]
for i in range(9): a = i * .7; prop('stone_01', (2.95 + .66 * math.cos(a), 8.4 + .66 * math.sin(a), -.03), i * 50, .11, tris=110)
# 2: the first-aid box on the gallery bench
def bench(x, y, l, col, z=FZ):
    box((x - .19, y - l / 2, z + .40), (x + .19, y + l / 2, z + .45), WOOD, col, 40); [box((x - .16, y + s * (l / 2 - .15) - .03, z), (x + .16, y + s * (l / 2 - .15) + .03, z + .40), WOOD, shade(col, .85), 20, True) for s in (-1, 1)]
bench(-4.0, 15.1, 1.7, '#5fb0a0'); prop('medical_box', (-3.95, 14.95, FZ + .45), 90, .15, tris=600)
# 3: three backpacks on a bench
def pack3(o, col, k, s=1.0):
    with at(o, 90 + k, s):
        for i, (w, d, z0, z1) in enumerate(((.15, .085, 0, .36),)):
            pr = [(-1, 0), (1, 0)]; n = 20
            sec = lambda z: (w * (1 - .55 * max(0, (z - .24) / .15) ** 2.2), d * (1 - .5 * max(0, (z - .24) / .15) ** 2.2)); zs = [0, .02, .10, .20, .27, .32, .355, .375]; ring = []
            for z in zs: a, b = sec(z); f = .86 if z == 0 else 1; ring.append([np.array([a * f * np.sign(math.cos(t)) * abs(math.cos(t)) ** .55, b * f * np.sign(math.sin(t)) * abs(math.sin(t)) ** .55, z]) for t in np.linspace(0, 2 * math.pi, n + 1)])
            for r0, r1 in zip(ring, ring[1:]):
                for j in range(n): q = [r0[j], r0[j + 1], r1[j + 1], r1[j]]; quad(q, FLAT, col, 40, ns=[unit([v[0] * .6, v[1] * 2, (v[2] - .19) * .5]) for v in q])
            quad(ring[-1][:-1], FLAT, col, 40)
        b0 = [(.10 * np.sign(math.cos(t)) * abs(math.cos(t)) ** .5, -.085 - .045 * abs(math.sin(t)) ** .5) for t in np.linspace(math.pi, 2 * math.pi, 9)]
        for (x0, y0), (x1, y1) in zip(b0, b0[1:]): quad([(x0, y0, .03), (x1, y1, .03), (x1, y1, .17), (x0, y0, .17)], FLAT, shade(col, .86), 40)
        quad([(x, y, .17) for x, y in b0], FLAT, shade(col, .95), 40); pipe([(-.09, -.128, .165), (.09, -.128, .165)], .004, FLAT, '#efe6d0', 100, 5); pipe([(.145 * math.cos(a), -.05, .20 + .15 * math.sin(a)) for a in np.linspace(.15, math.pi - .15, 13)], .004, FLAT, '#efe6d0', 100, 5); pipe([(-.03, .02, .37), (-.03, .02, .42), (.03, .02, .42), (.03, .02, .37)], .008, FLAT, shade(col, .6), 20, 5); [pipe([(s * .07, .09, .33), (s * .08, .15, .2), (s * .08, .09, .04)], .013, FLAT, shade(col, .6), 10, 5) for s in (-1, 1)]
bench(-4.0, 20.6, 2.2, '#3f8fc0'); pack3((-3.95, 19.95, FZ + .45), '#c8322a', 4, 1.12); pack3((-3.95, 20.6, FZ + .45), '#1f7a4a', -5, 1.12); pack3((-3.95, 21.25, FZ + .45), '#2a5fa8', 3, 1.12); ball((-3.5, 22.2, FZ))
# 4: the corner shop with its scale
house(3.9, 9.4, 20.4, 28.4, 2.7, 1.2, '#3fa8a0', '#f7f2e2', [(3.6, 2.7, 1.35, .95, False, None), (6.7, 1.0, 2.1, 0, False, 'door')], 1, '#c9c4ba')
cy = 28.4 - 3.6; box((3.45, cy - 1.5, 1.02), (4.3, cy + 1.5, 1.09), WOOD, '#d9a24a', 60); slope((2.75, cy + 1.9, 2.22), (2.75, cy - 1.9, 2.22), (3.9, cy - 1.9, 2.68), (3.9, cy + 1.9, 2.68), IRON, '#c0301f', under=(WOOD, '#e6c999'), turn=True); [pipe([(2.9, cy + s * 1.7, 0), (2.9, cy + s * 1.7, 2.22)], .035, WOOD, '#f7f2e2', 20, 7) for s in (-1, 1)]
box((3.80, cy - 1.5, 2.74), (3.88, cy + 1.5, 3.24), WOOD, '#8f2418', 20); sheet('colmado', (3.795, cy, 2.99), 2.8, .467, 'w', 0, 0)
quad([(6.4, cy + 2.2, .16), (6.4, cy - 2.2, .16), (6.4, cy - 2.2, 2.8), (6.4, cy + 2.2, 2.8)], BO, '#8fc4bc')
for k in range(4):
    z = .55 + k * .55; box((6.05, cy - 1.7, z), (6.4, cy + 1.7, z + .03), WOOD, '#c9a06c', 20); y = cy - 1.6
    while y < cy + 1.55: w = rnd.uniform(.08, .16); hh = rnd.uniform(.14, .34); c = rnd.choice(['#c8322a', '#e0a020', '#2a5fa8', '#f2ead6', '#1f7a4a', '#d9643a', '#7a4a2a']); lathe((6.22, y + w / 2, z + .03), [(w * .46, 0), (w * .46, hh * .8), (w * .3, hh * .92), (w * .3, hh), (.001, hh)], FLAT, c, 110, 10) if rnd.random() < .55 else box((6.12, y, z + .03), (6.34, y + w, z + .03 + hh), FLAT, c, 60, skip='b'); y += w + rnd.uniform(.01, .05)
lamps.append(((5.2, cy, 2.4), 10, .2)); prop('bananas', (3.8, cy - .85, 1.09), 60, tris=600, scale=1.15); prop('wicker_basket_01', (3.9, cy + 1.0, 1.09), 0, .16, tris=600); [prop('food_avocado_01', (3.85 + .07 * math.cos(a), cy + 1.0 + .10 * math.sin(a), 1.16), a * 60, tris=250, scale=1.0) for a in (0, 1.6, 3.2, 4.8)]
with at((3.8, cy + .05, 1.09), -90):                                                # a counter scale: base, dial, pan
    box((-.13, -.11, 0), (.13, .11, .05), FLAT, '#c8322a', 150); box((-.10, -.05, .05), (.10, .08, .25), FLAT, '#c8322a', 150); pipe([(0, -.045, .15), (0, -.075, .15)], .078, FLAT, '#f7f2e2', 60, 24, True); pipe([(0, -.079, .15), (.03, -.079, .20)], .004, FLAT, '#1f1406', 0, 4); [pipe([(.062 * math.sin(a), -.078, .15 + .062 * math.cos(a)), (.070 * math.sin(a), -.078, .15 + .070 * math.cos(a))], .003, FLAT, '#1f1406', 0, 4) for a in np.linspace(0, 6.283, 13)]; lathe((0, .015, .25), [(.03, 0), (.03, .03), (.15, .05), (.18, .08), (.175, .08), (.14, .056), (.001, .05)], FLAT, '#cfd2d2', 220, 24)
prop('plastic_crate_02', (3.3, cy - 1.1, 0), 5, .3, tris=500); prop('plastic_crate_03', (3.3, cy - 1.1, .3), 12, .3, tris=500); prop('plastic_monobloc_chair_01', (3.0, 27.4, 0), -120, .84, tris=900); prop('small_lpg_tank', (3.5, 28.9, 0), 0, .5, tris=600); sheet('precios', (3.885, 27.4, 1.62), .62, .46, 'w', 0, 0)
sack((3.35, 22.55, 0), .36, .5); sack((3.3, 23.1, 0), .36, .48, '#e6dcc4')
# 5: a desk in the yard, a name on a paper
prop('SchoolDesk_01', (-2.75, 34.2, 0), 90, .76, tris=1000); prop('SchoolChair_01', (-3.35, 34.2, 0), 90, .84, tris=900); sheet('acta', (-2.72, 34.18, .772), .27, .36, 'up', 86, 0); pipe([(-2.62, 34.44, .775), (-2.76, 34.47, .775)], .005, FLAT, '#1c3f73', 120, 6, True)
box((-3.9, 32.0, 0), (-3.5, 35.8, .42), STONE, '#e0cda6', skip='b')
# ---------- yard: swing tree, fence of pickets, hopscotch, street behind ----------
tree((5.4, 13.0, 0), 5.4, 2.5, '#4f8a35', 1, 430); tree((-6.4, 5.0, 0), 4.6, 2.0, '#c9542a', 2, 460); tree((5.6, 36.5, 0), 4.8, 2.1, '#4f8a35', 3, 350); tree((-6.6, 37.5, 0), 4.6, 2.0, '#5d9a3c', 4, 320)
pipe([(5.4, 13.0, 3.2), (3.7, 12.0, 3.35)], .06, BARK, '#8f7a5c', 0, 7); [pipe([(3.95 + s * .02, 12.15 + s * .22, 3.3), (3.95, 12.15 + s * .22, .55)], .010, FLAT, '#c9b48c', 0, 4) for s in (-1, 1)]; box((3.82, 11.88, .52), (4.08, 12.42, .56), WOOD, '#c8322a', 40)
for y in np.arange(-6, 6.6, .19): c = ('#f7f2e2', '#f7f2e2')[0]; box((3.3, y, .1), (3.33, y + .11, .92), WOOD, c, 20, True); quad([(3.3, y + .11, .92), (3.3, y, .92), (3.3, y + .055, 1.0)], WOOD, c)
for z in (.32, .74): box((3.33, -6, z), (3.37, 6.6, z + .07), WOOD, '#e6dfc8', 10)
for y in np.arange(36.6, 41.5, .19): box((-3.33, y, .1), (-3.3, y + .11, .92), WOOD, '#f7f2e2', 20, True)
for z in (.32, .74): box((-3.37, 36.6, z), (-3.33, 41.5, z + .07), WOOD, '#e6dfc8', 10)
for i, (u, n) in enumerate(((0, 1), (.42, 1), (.84, 2), (1.26, 1), (1.68, 2))):       # hopscotch in chalk
    for k in range(n):
        x0 = 1.1 + (k - n / 2) * .42; y0 = 16.2 + u; z = .026
        for a, b, c, d in ((x0, y0, x0 + .4, y0 + .025), (x0, y0 + .38, x0 + .4, y0 + .405), (x0, y0, x0 + .025, y0 + .4), (x0 + .378, y0, x0 + .403, y0 + .4)): quad([(a, b, z), (c, b, z), (c, d, z), (a, d, z)], FLAT, '#f7f2e2')
for x, y, s in ((8.8, 5, 1.1), (-12, 16, 1.2), (12, 32, 1.1), (4.2, 46, 1.0), (-5, 47, 1.1)): palms.append((x, y, 6.5 * s, s)); pipe([(x, y, -.2), (x + .1, y, 3), (x, y, 6.5 * s)], lambda u: .2 * (1.2 - .5 * u), BARK, '#a89a82', 0, 9)
for i, (x, y, r) in enumerate(((-3.7, 9.2, .5), (3.9, 17.6, .55), (4.6, 18.6, .5), (3.8, 32.4, .5), (-3.6, 30.9, .45), (4.4, 40.5, .7), (-2.6, 44.5, .7))): leafy((x, y, r * .6), r, ('#5f8a3c', '#c0406a', '#5f8a3c')[i % 3], 120, .12, .85, i)
house(10.5, 16, 38, 45, 2.7, 1.2, '#e07a5a', '#f7f2e2', [(2, 1, 1.2, .9, False, 'dark'), (4.6, 1, 2.1, 0, False, 'door')], 1, '#c9c4ba'); house(-16, -10.5, 40, 47, 2.7, 1.2, '#8fb8dc', '#f7f2e2', [(2, 1, 1.2, .9, False, 'dark'), (4.6, 1, 2.1, 0, False, 'door')], -1, '#b5473a')
grass(3.4, 7, -4, 19, 170, 0, .15); grass(-7, -3.1, -4, 10.8, 130, 0, .15); grass(3.1, 7, 29.5, 46, 130, 0, .15); grass(-7, -3.1, 31, 46, 110, 0, .15)
stop(0, 0, None, (-3.1, 6.2, 0), .3); stop(6.4, -.1, (2.95, 8.4, 1.35), (2.3, 9.3, 0)); stop(12.6, 0, (-3.95, 14.95, FZ + .72), (-3.95, 15.66, FZ + .45)); stop(18.4, 0, (-3.92, 20.6, FZ + .75), (-3.95, 21.55, FZ + .45)); stop(22.6, -.5, (3.72, cy + .05, 1.52), (3.75, cy + .55, 1.09)); stop(32.2, .3, (-2.72, 34.18, .86), (-3.7, 34.9, .42))
run('todos-cuentan')
