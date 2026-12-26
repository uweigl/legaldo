"""1844: a colonial street at night, five stops, and the square at daybreak."""
from kit import *
# ---------- the ground ----------
ny = 60
def hz(x): return .06 * (1 - (x / 2.9) ** 2)
for i in range(ny):
    a, b = -8 + i * .9, -8 + (i + 1) * .9
    for j in range(8):
        x0, x1 = -2.9 + 5.8 * j / 8, -2.9 + 5.8 * (j + 1) / 8; quad([(x0, a, hz(x0)), (x1, a, hz(x1)), (x1, b, hz(x1)), (x0, b, hz(x0))], COB, '#e9dcc6', 60)
for side in (-1, 1):                                                                # raised walk with its edge stones
    lo, hi = sorted((side * 2.9, side * X)); y = -8
    while y < 38.4: l = rnd.uniform(.7, 1.1); e, f = sorted((side * 2.9, side * 3.14)); k = rnd.uniform(.88, 1.06); box((e, y, -.02), (f, min(38.6, y + l) - .004, .17 + rnd.uniform(-.006, .008)), STONE, [int(v * k) for v in hx('#cfc0a0')], 20, skip='b'); y += l
    e, f = sorted((side * 3.14, side * X)); box((e, -8, 0), (f, 38.6, .155), STONE, '#bfae8c', 20, skip='b')
G = 60
quad([(-G, 40.6, -.01), (G, 40.6, -.01), (G, 110, -.01), (-G, 110, -.01)], EARTH, '#8d9468')                  # the square and what lies beyond
for i in range(6): quad([(-9 + 3 * i, 38.6, .0), (-6 + 3 * i, 38.6, .0), (-6 + 3 * i, 41.6, .0), (-9 + 3 * i, 41.6, .0)], COB, '#dccfb8', 40)
# ---------- houses ----------
Hs = [(-1, -8, -1.4, 4.0, PLAS, '#d9b06e', [('door', -5.8, 1.2, 2.4, 0), ('win', -3.2, 1.0, 1.4, 1.0)]),
      (-1, -1.4, 3.4, 4.5, PLAS, '#e8e0cf', [('lit', 1.0, 1.05, 1.5, 1.0)]),
      (-1, 3.4, 13.2, 5.3, STONE, '#f0dfbd', [('arch', 8.0, 2.3, 3.2, 0), ('win', 11.6, 1.0, 1.4, 1.35)]),
      (-1, 13.2, 19.6, 4.1, PLAS, '#93a69e', [('door', 15.0, 1.2, 2.4, 0), ('win', 17.8, 1.05, 1.45, 1.0)]),
      (-1, 19.6, 27.6, 4.6, PLAS, '#d9a184', [('door', 21.2, 1.2, 2.45, 0), ('open', 24.4, 1.7, 1.9, .95)]),
      (-1, 27.6, 33.0, 4.0, PLAS, '#e6d9b4', [('win', 29.2, 1.0, 1.4, 1.0), ('door', 31.4, 1.2, 2.4, 0)]),
      (-1, 33.0, 38.6, 4.7, PLAS, '#b9c3a2', [('lit', 34.6, 1.0, 1.45, 1.05), ('door', 36.9, 1.25, 2.45, 0)]),
      (1, -8, .2, 4.4, PLAS, '#a9b9b6', [('win', -5.6, 1.0, 1.4, 1.0), ('door', -2.4, 1.25, 2.4, 0)]),
      (1, .2, 6.4, 4.0, PLAS, '#e4c58c', [('door', 1.7, 1.2, 2.4, 0), ('win', 4.5, 1.05, 1.45, 1.0)]),
      (1, 6.4, 12.4, 4.7, PLAS, '#e9e1d2', [('lit', 8.0, 1.0, 1.5, 1.05), ('door', 10.6, 1.2, 2.4, 0)]),
      (1, 12.4, 20.4, 5.0, STONE, '#e6d3b0', [('win', 14.0, .9, 1.2, 1.6), ('win', 18.8, .9, 1.2, 1.6)]),
      (1, 20.4, 27.0, 4.1, PLAS, '#d3a45c', [('door', 22.0, 1.2, 2.4, 0), ('lit', 25.0, 1.05, 1.45, 1.0)]),
      (1, 27.0, 34.4, 4.6, PLAS, '#c98f78', [('win', 28.6, 1.0, 1.45, 1.0), ('arch', 31.8, 1.7, 2.75, 0)]),
      (1, 34.4, 38.6, 4.0, PLAS, '#dcd6c4', [('win', 36.4, 1.05, 1.45, 1.0)])]
for side, a, b, h, lay, tint, holes in Hs:
    front(side, a, b, h, lay, tint, holes); roof(side, a, b, h)
for side in (-1, 1):                                                                # the corner houses turn into the square
    x0, x1 = side * X, side * 12; h = 4.7 if side < 0 else 4.0; q = [(x1, 38.6, 0), (x0, 38.6, 0), (x0, 38.6, h), (x1, 38.6, h + (.9 if side else 0))]; quad(q if side > 0 else q[::-1], PLAS, '#b9c3a2' if side < 0 else '#dcd6c4')
# ---------- 1844: the door, the lantern, the barrel Leo lands on ----------
lantern((-X + .42, 6.45, 2.25), -1, 1, 30); barrel((-3.28, 9.75, .155), .82, .27); barrel((-3.34, 10.42, .155), .70, .23); crate((-3.36, 5.9, .155), .46)
# ---------- 1844: the open shackles on a block of stone ----------
box((3.0, 15.35, .15), (3.62, 17.25, .62), STONE, '#efe0c2', 10, skip='b'); lantern((3.30, 15.62, .645), 0, 2, 20, .9)
def ring(o, r, t, a0, a1, tilt=0, k=14):
    pts = [(o[0] + math.sin(a) * r * math.cos(tilt), o[1] + math.cos(a) * r, o[2] + math.sin(a) * r * math.sin(tilt)) for a in np.linspace(a0, a1, k)]; pipe(pts, t, FLAT, '#6a625a', 150, 7)
ring((3.18, 16.22, .650), .085, .014, .5, 5.4); ring((3.27, 16.72, .650), .085, .014, 2.2, 7.2)
for i in range(9):                                                                  # its chain, parted in the middle
    u = i / 8; gap = .055 if i > 4 else 0; o = (3.20 + .05 * math.sin(i * 1.3) + (.05 if i > 4 else 0), 16.33 + .034 * i + gap, .642); t = (i % 2) * 1.2
    pipe([(o[0] + math.sin(a) * .013 * math.cos(t), o[1] + math.cos(a) * .026, o[2] + .004 + math.sin(a) * .013 * math.sin(t)) for a in np.linspace(0, 2 * math.pi, 9)], .0048, FLAT, '#6a625a', 150, 5)
# ---------- 1845: the open window, the French code on the sill ----------
xb = -X - .34; quad([(xb - 2.2, 22.6, 0), (xb - 2.2, 26.2, 0), (xb - 2.2, 26.2, 4.3), (xb - 2.2, 22.6, 4.3)], PLAS, '#c98a5c')
for yy, f in ((22.6, 1), (26.2, -1)): q = [(xb, yy, 0), (xb - 2.2, yy, 0), (xb - 2.2, yy, 4.3), (xb, yy, 4.3)]; quad(q if f > 0 else q[::-1], PLAS, '#b87d54')
quad([(xb, 22.6, 4.3), (xb, 26.2, 4.3), (xb - 2.2, 26.2, 4.3), (xb - 2.2, 22.6, 4.3)], WOOD, '#7a5a3c'); quad([(xb, 22.6, .2), (xb - 2.2, 22.6, .2), (xb - 2.2, 26.2, .2), (xb, 26.2, .2)], WOOD, '#7a5a3c')
for k in range(4):                                                                  # shelves with bound volumes
    z = 1.05 + .42 * k; box((xb - 2.2, 23.2, z - .03), (xb - 1.95, 25.6, z), WOOD, '#5f422a', 40); y = 23.25
    while y < 25.5:
        w = rnd.uniform(.03, .065); hh = rnd.uniform(.24, .34)
        if rnd.random() < .86: box((xb - 2.16, y, z), (xb - 1.97, y + w, z + hh), FLAT, rnd.choice(['#6d2320', '#4a3420', '#7b5a34', '#2d4038', '#8a7550', '#5b2c22']), 60)
        y += w + .004
for d in (-1, 1):                                                                   # its shutters, folded back
    y = 24.4 + d * .85; a, b = sorted((y + d * .02, y + d * .82)); planks(-1, -X + .02, a, b, .98, 2.05, '#5f7f86', 5, .04); [box((-X + .06, a + .02, z), (-X + .085, b - .02, z + .09), WOOD, '#4f6c73', 30) for z in (1.12, 1.8)]
SILL = (-X - .10, 24.4, .95)
box((SILL[0] - .15, 24.12, .952), (SILL[0] + .11, 24.50, .985), FLAT, '#5a1f1b', 70); box((SILL[0] - .14, 24.13, .985), (SILL[0] + .10, 24.49, .999), FLAT, '#efe2c2', 10)     # the open book; its pages are drawn by the browser
lathe((SILL[0], 23.78, .95), [(.055, 0), (.06, .012), (.02, .02), (.016, .07), (.03, .085), (.03, .095)], FLAT, '#a8803a', 170, 14); lathe((SILL[0], 23.78, 1.045), [(.013, 0), (.013, .13), (.002, .132)], FLAT, '#f2e8cd', 40, 8)
glows.append([SILL[0], 23.78, 1.205, .42, 3]); lamps += [((SILL[0], 23.78, 1.24), 13, .03), ((xb - 1.1, 24.4, 2.4), 20, .25)]
# ---------- 1861: the lantern that goes out ----------
lantern((X - .42, 30.35, 2.2), 1, 4, 30); crate((3.36, 33.35, .155), .56); barrel((3.36, 29.55, .155), .74, .25)
box((X + .34 - .10, 30.98, 1.06), (X + .34 - .02, 32.62, 1.22), WOOD, '#5f452e', 30)                       # the bar across the door
# ---------- 1865: the square at daybreak ----------
lathe((0, 47.2, 0), [(1.35, 0), (1.35, .22), (.95, .22), (.95, .46), (.55, .46), (.55, .72), (.001, .72)], STONE, '#efe2c6', 20, 8)
pipe([(0, 47.2, .7), (0, 47.2, 3.4), (0, 47.2, 6.6)], lambda u: .055 - .02 * u, WOOD, '#e6dcc6', 60, 10); lathe((0, 47.2, 6.6), [(.02, 0), (.07, .05), (.06, .12), (.001, .16)], FLAT, '#c79a3c', 190, 12)
box((-.95, 42.1, 0), (-.55, 42.5, .84), STONE, '#efe2c6', 20, skip='b'); box((-1.0, 42.05, .84), (-.50, 42.55, .92), STONE, '#f2e6cc', 20)      # the post Leo lands on
for side in (-1, 1):                                                                # a low wall with a gap, posts, benches
    a, b = sorted((side * 1.9, side * 11)); box((a, 52.0, 0), (b, 52.4, .85), STONE, '#e2d2ae', skip='b'); box((side * 1.9 - .28, 51.92, 0), (side * 1.9 + .28, 52.48, 1.35), STONE, '#efe2c4', skip='b')
    a, b = sorted((side * 3.6, side * 5.4)); box((a, 46.2, .36), (b, 46.75, .48), STONE, '#efe2c4', 20); [box((side * (3.6 + q) - .12, 46.28, 0), (side * (3.6 + q) + .12, 46.68, .36), STONE, '#d2c19c', skip='bt') for q in (.25, 1.55)]
palms += [(-6.8, 44.6, 8.6, 1), (7.4, 45.4, 9.4, 2), (-9.4, 50.5, 10.4, 3), (5.2, 55.6, 9.0, 4), (-4.4, 58.0, 10.2, 5), (10.8, 52.6, 8.4, 6), (-14.5, 60, 11, 7), (15.5, 62, 10.5, 8)]
for x, y, h, s in palms:
    pr = [(.30, 0), (.24, .3)] + [(.17 + .05 * math.sin(math.pi * u), .3 + (h - 1.7) * u) for u in np.linspace(0, 1, 7)]; lathe((x, y, 0), pr, BARK, '#cfc6b4', 10, 14); lathe((x, y, h - 1.4), [(.17, 0), (.20, .25), (.15, 1.0), (.07, 1.45)], FLAT, '#6c8a3c', 90, 12)
# ---------- where the visitor stands, what glows, where Leo lands ----------
stop(0, 0, None, (-3.36, 5.9, .545))
stop(6.6, .5, (-3.93, 8.58, 1.62), (-3.28, 9.75, .975))
stop(14.8, .5, (3.22, 16.47, .98), (3.34, 17.02, .62))
stop(22.4, .3, (-3.82, 24.30, 1.24), (-3.70, 24.92, .95))
stop(28.2, -.3, (3.33, 30.35, 2.32), (3.36, 29.55, .895), .45)
stop(37.2, 0, (1.15, 47.2, 5.45), (-.75, 42.3, .92), .64)
sheet('constitucion', (-3.975, 8.58, 1.62), .54, .76, 'e', -1, .62); sheet('code1', (-3.865, 24.215, 1.004), .18, .24, 'up', 90, .75); sheet('code2', (-3.865, 24.40, 1.004), .18, .24, 'up', 90, .75)
ST['door'] = (3.0, 45.4, 0, -.2)
run('republica')
