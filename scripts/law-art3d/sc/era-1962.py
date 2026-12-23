from x_a import *
# 1962: dawn over a parcel of land from a farmhouse gallery: the newspaper, the hat, the hoe, rows of plantain
wd = tex('weathered_planks', 1.1, '2k', tint='#e8c9a0')
for i in range(20): box((7, .145, .03), (0, -1.7 + i * .15, -.015), wd, (0, 0, random.uniform(-.002, .002)), .004)
bl = paint('azulg', '#4fa39a', .55, .45, 1, .2, '#d8c7a0')
for x in (-1.15, 1.85): box((.11, .11, 3), (x, 1.12, 1.5), bl, bev=.01)
for a, b in ((-4, -1.15), (1.85, 5)):
    for z in (.18, .86): box((b - a, .06, .06), ((a + b) / 2, 1.12, z), bl)
    for k in range(1, int((b - a) / .14)): box((.036, .036, .66), (a + .14 * k, 1.12, .52), bl, bev=.003)
box((8, .1, .16), (0, 1.12, 2.62), bl); 
def per_():
    T = [('LEYES DE 1962', .09, 'serifb', .07), ('REFORMA AGRARIA:', .23, 'serifb', .062), ('tierra para el campo', .3, 'serifi', .05), ('~', .37, 'x', .008, '#4a453c', .5, 9), ('LEY DE PRENSA:', .57, 'serifb', .056), ('sin censura previa', .635, 'serifi', .046), ('~', .7, 'x', .008, '#4a453c', .5, 15)]
    p = words(1100, 1450, T, '#efe7d2', '#1b1815', None, 8); sheet(p, .36, .475, (0, 0, .004), (0, 0, 0), .03); [box((.355, .47, .004), (0, 0, -.004 + .002 * i), paper('pp', '#e4d9bf'), (0, 0, .01 * i), .001) for i in range(2)]
tb = model('painted_wooden_bench', (0, 0, -9), 0, 1); print('bench', size(tb)); 
box((1.5, .46, .05), (.42, .42, .47), tex('wood_planks', 1, '2k', tint='#ffd9ac'), bev=.008); [box((.06, .4, .46), (.42 + s * .62, .42, .23), tex('wood_planks', 1, '2k', tint='#e2b98c'), bev=.006) for s in (-1, 1)]
e = grupo(per_, (.2, .4, .5), -10, 1.05); model('fishermans_hat', (.98, .5, .5), 35, 1.0)
leo((.62, .52, .495), .115, -20, (-.3, -.35)); taza((-.14, .52, .495), 30)
pon = model('rusted_spade_01', (0, 0, 0), 0, 1); z = size(pon); print('spade', z); pon.location = (1.72, .98, .0 - z[2][0]); pon.rotation_euler = (R_(-6), R_(6), R_(10))
# the land below the gallery
n = 160; v = []; F = []
for i in range(n + 1):
    for j in range(121): x = (i / n - .5) * 60; y = 1.4 + j * .5; v.append((x, y, -.62 + .13 * math.cos(x * 2 * math.pi / 1.5) + .05 * noise.noise(Vector((x * 2, y * 2, 0)))))
F = [(i * 121 + j, (i + 1) * 121 + j, (i + 1) * 121 + j + 1, i * 121 + j + 1) for i in range(n) for j in range(120)]; mesh('surcos', v, F, tex('brown_mud_dry', 2, '2k', tint='#d79a72'), sm=True)
r = random.Random(7)
for i in range(-7, 8):
    for j in range(8): abs(i - .4) > .7 and platano((i * 1.5 + .75 * (j % 2), 4.4 + j * 2.5, -.55), r.uniform(.6, .95), i * 11 + j + 90)
ground(tex('leafy_grass', 1.8, '1k', tint='#a9c95c'), (200, 90), 108, .1); casita((-5.4, 26, -.5), 24, wall='#e0a05a', roof='#d9b79c')
for x, y, h, s in ((-13, 40, 8, 1), (6, 46, 8.5, 4), (15, 42, 8, 7), (-4, 56, 9, 9), (22, 60, 9, 11), (-24, 58, 9, 13)): palma((x, y, -.6), h, 1, s)
mountains(560, 260, 4, far=.45, haze='#e9b48c', col=('#24401f', '#56763f')); fondo('qwantani_sunset_puresky', .56, .5); sun(26, 34, 1.2, 3, (1, .8, .62)); area((-1.2, -1.7, 2), (.4, .5, .6), 1.4, 60, (1, .87, .74))
camera((-.3, -1.75, 1.42), (.2, 1.4, .72), 33, 4, (.35, .45, .6)); EXP = .15
