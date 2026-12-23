from x_d import *
# early light on a conuco: seed, spade, boots, and the furrows waiting
g = tex('farm_soil', 1.6, '2k', tint='#d8b49a'); n = 260; v = []; f = []; W_, D_ = 16, 22; r = random.Random(3)
for i in range(n + 1):
    for j in range(n + 1): x = W_ * (i / n - .5); y = -3.2 + D_ * j / n; fur = .085 * math.cos(x * 2 * math.pi / .95) * min(1, max(0, (y - .5) / .8)); v.append((x, y, fur + .035 * noise.noise(Vector((x * 2.3, y * 2.3, 0))) + .02 * noise.noise(Vector((x * 8, y * 8, 1)))))
for i in range(n):
    for j in range(n): a = i * (n + 1) + j; f.append((a, a + n + 1, a + n + 2, a + 1))
mesh('surcos', v, f, g, sm=True); ground(tex('leafy_grass', 2, '1k', tint='#a9c95c'), (160, 90), 63, .3).location.z = -.1
P = plantas('shrub_sorrel_01'); Q = plantas('calathea_orbifolia_01')
for i in range(-7, 8):
    x = i * .95
    for k in range(34): 
        yy = 1.3 + k * .42 + r.uniform(-.05, .05); e = Q(r.randrange(Q.n)); e.location = (x + r.uniform(-.05, .05), yy, .075); h = r.uniform(.22, .34); e.scale = [h / max(Q.h) * 1.2] * 3; e.rotation_euler[2] = r.uniform(0, 6)
# sacks
saco((-.62, .1, 0), ['SEMILLA', 'DE MAÍZ'], 10, .5, .78, .3, '#ffe6ba', '#1f5f3a', 3); saco((-1.18, .32, 0), ['ABONO'], -8, .5, .74, .3, '#ffe6ba', '#7a2b1c', 6)
# open sack of seed in front: a basket with maize
ce = model('wicker_basket_01', (.12, -.12, 0), 20, 1.0); z = size(ce); print('CESTA', z)
mz = plain('maiz', '#eda822', .3, Coat_Weight=.4); me = ball(1, (0, 0, -9), mz, (1, .8, .6), sub=2).data; cx, cy = (z[0][0] + z[0][1]) / 2, (z[1][0] + z[1][1]) / 2; RR = (z[0][1] - z[0][0]) * .36
lathe([(0, 0), (RR, 0)], (cx, cy, z[2][1] * .62), mz, 32)
for i in range(1500): a = r.uniform(0, 6.28); q = math.sqrt(r.random()); o = D.objects.new('m', me); bpy.context.scene.collection.objects.link(o); o.location = (cx + RR * q * math.cos(a), cy + RR * q * math.sin(a), z[2][1] * .63 + .05 * (1 - q * q)); o.scale = [.0068] * 3; o.rotation_euler = [r.uniform(0, 6) for _ in range(3)]
model('rubber_boots', (0, 0, -9)); bo = size(model('rubber_boots', (0, 0, -9))); print('BOTAS', bo)
uno('rubber_boots', 0, (.52, .02, 0), 25); uno('rubber_boots', 1, (.7, .08, 0), 12); 
sp = model('rusted_spade_01', (0, 0, 0), 0, 1.5); print('PALA', size(sp)); sp.location = (1.02, .4, -.14); sp.rotation_euler = (math.radians(-6), math.radians(7), .3)
B.sombrero((-1.17, .3, .7), 20, (4, -6), 1.1)
leo((-.62, .06, .72), .15, 26, (.4, -.3))
A_ = [(-5.2, 13, 1.3, 3), (-4.2, 14.5, 1.2, 5), (4.4, 12.5, 1.35, 8), (5.6, 13.6, 1.2, 11), (3.4, 15, 1.1, 14), (-6.6, 15, 1.35, 17)]
for x, y, s, k in A_: platano((x, y, 0), s, k)
palma((-7.5, 22, 0), 9, 1, 3, 3); palma((7.4, 24, 0), 10, 1, 7, -3); palma((9.6, 27, 0), 12, 1, 2)
casita((2.2, 24, 0), -12, wall='#e98f5a', trim='#fbf3df', shut='#2f7f6a', door='#2f7f6a')
mountains(500, 260, 6, far=.4); mountains(1300, 620, 3, far=.62)
ojo('qwantani_sunrise_puresky', .28, .8, .95); sun(17, 66, 5, .7, (1, .76, .5))
camera((.3, -2.75, 1.05), (-.08, .8, .62), 38, 4.5, (-.3, .1, .6)); EXP = .4
