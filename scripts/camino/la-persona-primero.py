"""2010-2013: an open courthouse. Arches on both sides, a garden outside, and a chair left free."""
from kit import *
rnd.seed(2010)
mats(ground=('marble', 2.6, .8, 1), stone=('stone', 2.2, 1.6), plas=('plas', 2.6, .8), tile=('slab', 1.8, 1.2), earth=('grass', 4.0, 1.4), wood=('planks', 1.5, 1.2))
ST.update(desgaste=.12, sun=(-.62, .38, -.62), roofs=False, door=(0, 43.4, .54, 0), fill=.26, blur=1.5, areaI=1.0, bounce=4, floor=[[0, 0], [4.4, 0], [6.2, .54], [100, .54]]); GR, SL = EARTH, TILE
FAR[0] = lambda p, lay: .06 if lay == GR and np.ptp(p[:, 0]) > 8 else .35 if abs(p[:, 0]).min() > 9 or p[:, 1].min() > 46 or p[:, 2].min() > 6 else 1.0
FL, W, H, Y0, Y1 = .54, 4.2, 4.9, 6.2, 47.0; WH, ST2 = '#f1ead9', '#e0cfa8'
# ---------- the square before it, the steps, and the ramp beside them ----------
ground(-7, 7, -10, 4.4, 0, SL, '#d9d0bd', 2.8); [ground(a, b, c, d, -.03, GR, '#afbf88', 26) for a, b, c, d in ((-60, -7, -40, 90), (7, 60, -40, 90), (-7, 7, -40, -10), (-7, 7, 49, 90))]
for i in range(4): box((-W, 4.4 + i * .45, 0), (W if i == 9 else 2.0, Y0 + .01, .135 * (i + 1)), STONE, '#eadfc4', 40, skip='bn')
box((-W - .5, 4.2, 0), (-W, Y0, 1.0), STONE, '#eadfc4', skip='b')
[ground(a, b, 4.4, 50, -.03, GR, '#afbf88', 2.8) for a, b in ((-7, -W), (W, 7))]; ground(-W, W, 44, 50, -.03, GR, '#afbf88', 4)
# ---------- the hall ----------
for i in range(14): [quad([(-W + j * 2.1, Y0 + i * 3, FL), (-W + (j + 1) * 2.1, Y0 + i * 3, FL), (-W + (j + 1) * 2.1, min(Y1, Y0 + (i + 1) * 3), FL), (-W + j * 2.1, min(Y1, Y0 + (i + 1) * 3), FL)], COB, '#fff4de', 170) for j in range(4)]
HO = [(2.2 + i * 3.4, 2.4, 3.7, 0, True) for i in range(11)]; ST['area'] = [((s * (W + .2), Y0 + a, FL + 2.0), 2.2, 3.2, (-s, 0, -.25)) for a, *_ in HO for s in (-1, 1)]
wall((-W, Y0 + .0, FL), 90, 38, H, HO, PLAS, WH, .5, trim=ST2, both=True); wall((W, Y0 + 38, FL), -90, 38, H, [(38 - a, *r) for a, *r in HO], PLAS, WH, .5, trim=ST2, both=True)
wall((-W - .5, Y0 - .5, FL), 0, 2 * W + 1, H, [(W + .5, 4.6, 4.3, 0, True)], PLAS, WH, .5, trim=ST2); wall((-W, 44.0, FL), 0, 2 * W, H, [], PLAS, WH, .4)
box((-W - .8, Y0 - .8, FL + H), (W + .8, 44.8, FL + H + .5), STONE, '#eadfc4'); quad([(-W, Y0, FL + H), (-W, 44, FL + H), (W, 44, FL + H), (W, Y0, FL + H)], PLAS, '#f4eee0')
for i in range(12): y = Y0 + .5 + i * 3.4; box((-W, y - .15, FL + H - .3), (W, y + .15, FL + H), WOOD, '#b98a5c', skip='t')
box((-2.9, Y0 - .56, FL + H - .02 + .0), (2.9, Y0 - .5, FL + H + .44), STONE, '#cdbb98'); sheet('tribunal', (0, Y0 - .815, FL + H + .25), 4.4, .46, 's', 0, 0)
for i in range(10):
    y = Y0 + 3.9 + i * 3.4 - 0.0
    for s in (-1, 1): None
# 1: the Constitution, open, at the height of one's eyes
with at((-2.7, 10.6, FL), 62):
    box((-.26, -.2, 0), (.26, .2, .08), WOOD, '#c08a5c', 60); box((-.07, -.07, .08), (.07, .07, .98), WOOD, '#c08a5c', 60, True); q = [(-.40, -.26, 1.0), (.40, -.26, 1.0), (.40, .26, 1.02), (-.40, .26, 1.02)]; box((-.42, -.28, .97), (.42, .28, 1.01), WOOD, '#b0794a', 80); tome((0, 0, 1.01), .30, .42, .075, '#1c3f73', 0, True)
sheet('const1', (-2.7 - .162 * math.cos(math.radians(62)), 10.6 - .162 * math.sin(math.radians(62)), FL + 1.077), .27, .40, 'up', 62, 0); sheet('const2', (-2.7 + .162 * math.cos(math.radians(62)), 10.6 + .162 * math.sin(math.radians(62)), FL + 1.077), .27, .40, 'up', 62, 0)
def rail(x, y0, y1):
    n = int((y1 - y0) / 1.2)
    for i in range(n + 1): y = y0 + (y1 - y0) * i / n; lathe((x, y, FL), [(.13, 0), (.13, .02), (.025, .04), (.02, .82), (.045, .86), (.02, .90), (.001, .92)], FLAT, '#c79a3c', 200, 14)
    for i in range(n): a, b = y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n; pipe([(x, a + (b - a) * t, FL + .80 - .16 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 9)], .022, FLAT, '#7a2230', 30, 7)
# 2: the empty chair, before a table with nobody above it
table((2.75, 19.6, FL), 1.0, 1.7, .78, '#b0794a', 0)
with at((2.45, 17.0, FL), 205):                                                     # a proper chair, its seat free
    c = '#b0794a'; box((-.27, -.26, .42), (.27, .26, .47), WOOD, c, 60); box((-.25, -.24, .47), (.25, .24, .525), FLAT, '#1c5f8c', 20)
    for x in (-.24, .24):
        box((x - .025, -.25, 0), (x + .025, -.20, .42), WOOD, c, 50, True); box((x - .025, .21, 0), (x + .025, .26, 1.08), WOOD, c, 50, True); box((x - .03, -.24, .68), (x + .03, .24, .72), WOOD, c, 60); box((x - .02, -.23, .47), (x + .02, -.19, .68), WOOD, c, 50, True)
    box((-.24, .215, .58), (.24, .255, 1.0), FLAT, '#1c5f8c', 20); box((-.27, .205, 1.0), (.27, .265, 1.08), WOOD, c, 60)
sheet('silla', (2.62, 19.05, FL + .787), .30, .145, 'up', -80, 0); prop('jug_01', (2.8, 20.1, FL + .78), 0, .24, tris=600); rail(-3.4, 13.4, 17.0)
# 3: fresh water by an arch
with at((-3.15, 24.6, FL)): lathe((0, 0, 0), [(.20, 0), (.17, .085), (.155, .085), (.13, .035), (.001, .03)], FLAT, '#c8322a', 130, 26); lathe((0, 0, .062), [(.146, 0), (.001, .0005)], FLAT, '#7fb0bd', 230, 26); lathe((-.05, .46, 0), [(.17, 0), (.145, .075), (.13, .075), (.11, .03), (.001, .03)], FLAT, '#2a5fa8', 130, 26); lathe((-.05, .46, .035), [(.118, 0), (.08, .02), (.001, .028)], FLAT, '#a8743c', 0, 22)
pipe([(-2.72 + .12 * math.cos(a), 24.25 + .12 * math.sin(a), FL + .02) for a in np.linspace(0, 6.283, 25)], .013, FLAT, '#7a2230', 90, 6); lathe((-2.60, 24.25, FL + .0), [(.001, .034), (.026, .034), (.026, .028), (.001, .028)], FLAT, '#c79a3c', 200, 12); lathe((-3.5, 25.9, FL), [(.42, 0), (.44, .09), (.36, .11), (.30, .06), (.001, .05)], FLAT, '#8f7a5c', 0, 24, True)
# 4: the ramp to the garden, with its rail
RY = 30.0
q = [(W - .55, RY - .0, FL + .006), (W + .6, RY, FL + .006)];  rx0, rx1 = 1.4, 3.7
box((rx0, 28.2, FL), (rx1, 29.0, FL + .012), SL, '#d9d0bd'); 
quad([(rx0, 29.0, FL + .01), (rx1, 29.0, FL + .01), (rx1, 33.4, FL + .46), (rx0, 33.4, FL + .46)], SL, '#d9d0bd', 60); quad([(rx0, 33.4, FL), (rx0, 29.0, FL), (rx0, 33.4, FL + .46)], STONE, '#eadfc4'); quad([(rx0, 33.4, FL), (rx1, 33.4, FL), (rx1, 33.4, FL + .46), (rx0, 33.4, FL + .46)][::-1], STONE, '#eadfc4'); box((rx0, 33.4, FL), (rx1, 35.6, FL + .46), STONE, '#eadfc4', 30, skip='b')
for x in (rx0 + .06, rx1 - .06):
    for h in (.58, .92): pipe([(x, 28.7, FL + h - .05), (x, 29.0, FL + h), (x, 33.4, FL + .45 + h), (x, 35.4, FL + .45 + h)], .022, FLAT, '#c9ced2', 220, 9)
    for t in np.linspace(0, 1, 5): y = 29.0 + 4.4 * t; pipe([(x, y, FL + .45 * t), (x, y, FL + .45 * t + .92)], .018, FLAT, '#c9ced2', 200, 7)
with at((2.55, 28.55, FL + .016), -90):                                             # the mark on the floor
    box((-.36, -.36, 0), (.36, .36, .002), FLAT, '#1c5f8c'); pipe([(.02 + .16 * math.cos(a), -.06 + .16 * math.sin(a), .006) for a in np.linspace(-3.9, .9, 20)], .016, FLAT, '#ffffff', 0, 5); lathe((-.03, .24, .003), [(.04, 0), (.001, .003)], FLAT, '#ffffff', 0, 12); pipe([(-.03, .18, .006), (-.02, .02, .006), (.10, .02, .006), (.17, -.16, .006), (.23, -.15, .006)], .018, FLAT, '#ffffff', 0, 5); pipe([(-.03, .11, .006), (.10, .10, .006)], .014, FLAT, '#ffffff', 0, 5)
prop('wheelchair_01', (2.5, 34.5, FL + .46), 180, .92, tris=1800)
# 5: the cabinet of files and its key
for k in range(2): cabinet((-3.75, 35.1 + k * .98, FL), 90, '#7d8a8f', lay=FLAT)
with at((-2.9, 37.4, FL), 0): box((-.3, -.45, 0), (.3, .45, .84), WOOD, '#c08a5c', 40); box((-.33, -.48, .84), (.33, .48, .88), WOOD, '#b0794a', 60)
sheet('ficha', (-2.82, 37.45, FL + .888), .36, .168, 'up', 88, 0)
with at((-2.68, 37.12, FL + .895), 35):                                             # the key
    pipe([(.04 * math.cos(a), .04 * math.sin(a), .006) for a in np.linspace(0, 6.283, 21)], .009, FLAT, '#d1a23c', 210, 7); pipe([(.045, 0, .006), (.20, 0, .006)], .009, FLAT, '#d1a23c', 210, 7, True); box((.15, -.05, .0), (.165, 0, .012), FLAT, '#d1a23c', 210); box((.18, -.055, .0), (.195, 0, .012), FLAT, '#d1a23c', 210)
rail(3.4, 38.6, 42.2)
for x, y in ((-3.6, 14.2 + 5.6), (3.55, 13.4), (3.5, 23.6), (-3.55, 31.2), (3.5, 37.0), (-3.5, 42.4)): lathe((x, y, FL), [(.20, 0), (.27, .30), (.30, .46), (.26, .46), (.25, .40), (.001, .40)], SL, '#efe6d2', 40, 20, True); leafy((x, y, FL + .86), .44, '#4f8a3c', 150, .15, 1.1, int(y))
# ---------- the garden on both sides ----------
for s, col in ((-1, '#4f8a35'), (1, '#5d9a3c')):
    for i in range(6): x, y = s * (9.0 + 1.6 * (i % 2)), 5 + i * 8; tree((x, y, 0), 5.2 + .5 * (i % 3), 2.2, '#c9542a' if i == 2 and s < 0 else col, 10 * s + i + 20, 270)
    for i in range(15): y = 7.4 + i * 2.6; leafy((s * 6.0, y, .35), .55, ('#4f8a35', '#c0406a', '#5d9a3c', '#e0a83c')[(i * 3 + s) % 4], 62, .18, .8, i + 40)
    for i in range(3): x, y = s * (14 + i), 12 + i * 13; palms.append((x, y, 7.2, 1.15)); pipe([(x, y, -.2), (x + .1, y, 3.2), (x, y, 7.2)], lambda u: .22 * (1.2 - .5 * u), BARK, '#a89a82', 0, 9)
    grass(*sorted((s * 5.0, s * 8.5)), 4, 44, 130, -.02, .17)
for x, y in ((-6.2, 1.5), (6.2, 1.5)): palms.append((x, y, 6.2, 1.0)); pipe([(x, y, -.2), (x + .1, y, 3), (x, y, 6.2)], lambda u: .2 * (1.2 - .5 * u), BARK, '#a89a82', 0, 9); lathe((x, y, 0), [(1.0, 0), (1.0, .4), (.85, .4), (.85, .34), (.001, .36)], STONE, '#eadfc4', 0, 26)
q = [(2.0, .2, 0), (W, .2, 0), (W, Y0, FL), (2.0, Y0, FL)]; quad(q, SL, '#d9d0bd', 40); quad([(2.0, Y0, 0), (2.0, .2, 0), (2.0, Y0, FL)], STONE, '#eadfc4'); quad([(W, .2, 0), (W, Y0, 0), (W, Y0, FL)], STONE, '#eadfc4')
for x in (2.06, W - .06): pipe([(x, .1, .86), (x, .4, .90), (x, Y0, FL + .90)], .022, FLAT, '#c9ced2', 220, 9); [pipe([(x, .4 + 5.8 * t, FL * t), (x, .4 + 5.8 * t, FL * t + .90)], .018, FLAT, '#c9ced2', 200, 7) for t in np.linspace(0, 1, 5)]
stop(0, 0, None, (-W - .25, 5.0, 1.0), .5); stop(8.4, 0, (-2.6, 10.55, FL + 1.22), (-3.72, 12.0, FL + .0)); stop(15.0, -.1, (2.45, 17.0, FL + .78), (2.62, 18.95, FL + .78)); stop(22.4, .1, (-3.0, 24.6, FL + .28), (-3.3, 25.62, FL + .06)); stop(26.4, -.5, (2.55, 29.4, FL + .55), (rx0 + .06 + .22, 33.9, FL + .46), .5); stop(35.0, .2, (-2.75, 37.25, FL + 1.02), (-2.95, 37.72, FL + .88))
run('la-persona-primero')
