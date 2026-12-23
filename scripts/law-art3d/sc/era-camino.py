from x_a import *
# the road into the past: a dirt road through a valley at first light, palms on both sides, a lit casita
def cx(y): return .9 * math.sin(y * .075) + .012 * max(0, y - 10) * 1.1 - .2
n = 170; v = []; f = []
for i in range(n + 1):
    y = -7 + i * .6; w = 1.5
    for j in range(13):
        q = j / 12 * 2 - 1; z = .035 - .07 * math.exp(-((abs(q) - .5) / .17) ** 2) + .02 * noise.noise(Vector((q * 3, y * 1.3, 0))) - (.06 if abs(q) > .96 else 0); v.append((cx(y) + q * w * (1 + .05 * math.sin(y * 1.7 + j)), y, z + .03))
    if i: b = (i - 1) * 13; f += [(b + j, b + j + 1, b + j + 14, b + j + 13) for j in range(12)]
mesh('camino', v, f, tex('brown_mud_dry', 2.2, '2k', tint='#ffdcb8'), sm=True)
ground(tex('leafy_grass', 1.6, '2k', tint='#c6d878'), (220, 190), 80, .05)
AV = [(cx(y) - 1.4, cx(y) + 1.4, y, y + 1) for y in range(-8, 44)]
cesped((-8, 9, -5.2, 18), AV, 58, .15, 4); scatter('grass_medium_01', 160, (-12, 13, -4, 30), AV, (.8, 1.6)); scatter('shrub_01', 90, (-34, 36, 14, 70), [(cx(y) - 5, cx(y) + 5, y, y + 6) for y in range(0, 72, 6)], (1.4, 2.6))
r = random.Random(5)
for i in range(9):
    y = 7 + i * 6.4
    for s in (-1, 1): palma((cx(y) + s * (3.7 + r.uniform(0, .6) + .03 * y), y + r.uniform(-1, 1), 0), r.uniform(6.4, 7.8), 1, i * 2 + (s > 0) + 1, r.uniform(-3, 3))
for i in range(26): palma((r.choice((-1, 1)) * r.uniform(14, 46), r.uniform(34, 85), 0), r.uniform(7, 10), 1, i + 40)
casita((8.8, 17, 0), -20, wall='#7cc3bd', roof='#d9b79c'); area((7.7, 13.0, 2.4), (8.2, 15.5, 1.5), .8, 120, (1, .6, .28)); platano((5.4, 13.4, 0), 1.0, 3); platano((12.6, 12, 0), 1.2, 5); platano((-6.4, 12, 0), 1.1, 8); platano((-7.6, 14, 0), 1.2, 9)
wd = tex('bark_brown_01', .6, '2k', tint='#f4dcc0'); Y = (-2.6, .6, 3.8, 7, 10.2)
for i, y in enumerate(Y): lathe([(0, 0), (.075, 0), (.068, 1.02), (.05, 1.05), (0, 1.05)], (cx(y) + 1.85 + .02 * i, y, 0), wd, 18, (.02 * (i % 2), .03 * (-1) ** i, i))
for z in (.45, .82): tubo([(cx(y) + 1.85, y - .02, z) for y in Y], .004, plain('alambre', '#8d8378', .5, .8))
leo((cx(-2.6) + 1.85, -2.6, 1.045), .125, 24, (-.35, .1))
mountains(700, 300, 2, far=.42, haze='#e8b996', col=('#24401f', '#56763f')); mountains(1700, 900, 5, far=.66, haze='#e6bfa8')
fondo('qwantani_sunset_puresky', .63, .55); area((-1.0, -6.2, 2.6), (1.5, -2.6, 1.1), 1.6, 120, (1, .86, .72)); sun(12, 146, 3.4, 1.5, (1, .66, .38)); sun(30, 24, 1.1, 4, (1, .84, .68))
camera((.0, -6.6, 1.5), (.55, 6, 1.95), 30, 5, (cx(-2.6) + 1.85, -2.6, 1.2)); EXP = .32
