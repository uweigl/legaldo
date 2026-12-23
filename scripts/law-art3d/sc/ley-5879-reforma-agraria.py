from x_c import *
fondo('pretoria_gardens', .22, .7); sun(17, -56, 5, .6, (1, .74, .46))
n = 220; v = []; F = []
for i in range(n + 1):
    for j in range(91): x = (i / n - .5) * 26; y = -1.4 + j * .2; v.append((x, y, (.075 * math.cos(x * 2 * math.pi / .95) + .03 * noise.noise(Vector((x * 3, y * 3, 0))) + .02 * noise.noise(Vector((x * 9, y * 9, 1)))) - .06))
F = [(i * 91 + j, (i + 1) * 91 + j, (i + 1) * 91 + j + 1, i * 91 + j + 1) for i in range(n) for j in range(90)]; mesh('surcos', v, F, tex('brown_mud_dry', 1.6, '2k', tint='#e0b08a'), sm=True); ground(tex('leafy_grass', 1.6, '1k', tint='#b9cf78'), (90, 50), 41, .03)
r = random.Random(4)
for i in range(-5, 7):
    for j in range(7): (abs(i * .95 - .1) > .6 or j > 2) and platano((i * .95 * 2 + .95 * (j % 2), 3.4 + j * 1.9 + r.uniform(-.2, .2), 0), r.uniform(.55, .8), i * 13 + j + 80)
wd = tex('wood_planks', .9, '2k', tint='#e8cba8'); box((.11, .11, 1.0), (-.52, .15, .42), wd, (0, .03, .2), .012); sign('PARCELA', .52, .17, (-.52, .08, .68), 6, '#f4ecd8', '#5a3418', 'sans', None, .6)
leo((-.505, .15, .915), .092, 12, (.3, -.2)) if False else None
pon('rusted_spade_01', (.62, .3, -.08), 20, 1, tilt=(-4, 5)); pon('rubber_boots', (.98, .25, -.05), -25, 1) if False else None
def canasta():
    pon('wicker_basket_01', (0, 0, 0), 0, 1.35); q = random.Random(3); t = NT('yuca'); t.l(t.ramp(t.noise(t.map((1, 1, .25)), 40, 8), [(.3, '#5a3a22'), (.7, '#9a704a')]), t.b.inputs['Base Color']); t.set(Roughness=.85); t.bump(t.noise(t.map(), 60, 6), .5, .003)
    for i in range(9): a = q.uniform(-.5, .5); lathe([(0, -.15), (.012, -.14), (.028, -.08), (.033, 0), (.026, .09), (.01, .15), (0, .16)], (q.uniform(-.1, .1), q.uniform(-.07, .07), .16 + q.uniform(0, .05)), t.mat, 20, rot=(q.uniform(1.0, 1.9), q.uniform(-.3, .3), q.uniform(0, 3.1)))
grp(canasta, (.3, -.12, -.01), 12); pon('fishermans_hat', (.62, .3, 1.0), 20, 1) if False else None
box((.62, .4, .3), (-.02, .42, .1), tex('wooden_planks', .8, '1k'), (0, 0, .1), .008); leo((-.0, .4, .25), .11, 22, (.3, -.3))
def bohio(): casita((0, 0, 0), 0, 5, 4, 2.4, '#8fc9a8', '#f4ead2', '#e9d9b4', 1.5, '#d9a884')
grp(bohio, (-6.0, 15, 0), 22); palma((-9, 18, 0), 9, 1, 3); palma((7, 20, 0), 11, 1, 5); palma((1.2, 24, 0), 10, 1, 7)
camera((.05, -1.95, .62), (.02, .3, .47), 36, 3.2, (0, .2, .4)); EXP = .35
