from x_a import *
from x_c import pon, _sz
import x_b as B, x_c as C, x_d as X
# six in the morning on the dairy farm: two cans, a full glass, a cheese under its cloth and green pasture
ground(tex('leafy_grass', 1.6, '2k', tint='#b9cf78'), (140, 100), 40, .05); cesped((-4, 4, .2, 9), [(-1.3, 1.3, .2, 1.4)], 170, .11, dry=.1)
wd = tex('weathered_brown_planks', .8, '2k', tint='#ecd0a8'); box((1.9, .62, .05), (0, .62, .56), wd, bev=.006); [box((.09, .09, .54), (x, y, .27), wd) for x in (-.82, .82) for y in (.4, .84)]
z = .585; mt = NT('estano180'); n = mt.noise(mt.map(), 14, 6, .6); mt.l(mt.ramp(n, [(.3, '#8f979a'), (.7, '#c9cfd0')]), mt.b.inputs['Base Color']); mt.set(Metallic=.9, Roughness=.34); mt.bump(mt.noise(mt.map(), 5, 4), .12, .01); mt = mt.mat
def cantara(tapa=True):
    lathe([(0, 0), (.118, 0), (.124, .008), (.122, .02), (.122, .3), (.116, .33), (.074, .39), (.066, .405), (.066, .44), (.08, .462), (.083, .466), (.08, .468), (.062, .444), (.06, .4), (0, .39)], (0, 0, 0), mt, 72); [torus(.1225, .004, (0, 0, q), mt) for q in (.06, .29)]
    if tapa: lathe([(0, .5), (.035, .5), (.074, .49), (.088, .478), (.09, .464), (.08, .46), (0, .46)], (0, 0, 0), mt, 72); tubo([(-.03, 0, .498), (-.03, 0, .52), (.03, 0, .52), (.03, 0, .498)], .005, mt)
    for s in (-1, 1): tubo([(s * .1, 0, .35), (s * .135, 0, .37), (s * .135, 0, .42), (s * .066, 0, .43)], .007, mt)
grupo(cantara, (-.62, .7, z), 20); grupo(cantara, (-.34, .76, z), -30)
def rot_(): sheet(words(1000, 420, [('LECHE', .3, 'sans', .36, '#1d3557'), ('DEL PAÍS', .71, 'sans', .36, '#1d3557')], '#fffaf0', '#1d3557', '#1d3557'), .27, .113, (0, 0, .0565), (90, 0, 0), thick=.002)
grupo(rot_, (-.44, .47, z), 5, 1, (-14, 0)); box((.14, .03, .016), (-.44, .5, z + .008), wd)
# glass of milk
g = X.vidrio('vaso180'); lathe([(0, 0), (.031, 0), (.037, .115), (.0355, .115), (.0295, .006), (0, .006)], (-.13, .46, z), g, 48); lathe([(0, .0065), (.0293, .0065), (.0343, .095), (0, .0955)], (-.13, .46, z), plain('leche180', '#fffdf4', .25, Subsurface_Weight=.3), 48)
# cheese wheel on a board, a wedge cut out
box((.3, .22, .018), (.13, .56, z + .009), wood('tabq180', '#8a5a30', '#b98550', '#d8aa70'), (0, 0, R_(-6)), .006)
q = plain('queso180', '#f6e7b8', .5, Subsurface_Weight=.25); v = []; f = []; N = 60; a0, a1 = R_(-60), R_(255)
for i in range(N + 1): a = a0 + (a1 - a0) * i / N; v += [(.09 * math.cos(a), .09 * math.sin(a), 0), (.09 * math.cos(a), .09 * math.sin(a), .06)]
c = len(v); v += [(0, 0, 0), (0, 0, .06)]
for i in range(N): b = 2 * i; f += [(b, b + 2, b + 3, b + 1), (c + 1, b + 1, b + 3), (c, b + 2, b)]
f += [(c, 0, 1, c + 1), (2 * N, c, c + 1, 2 * N + 1)]; o = mesh('queso', v, f, q, (.13, .57, z + .018)); bevel(o, .004)
b = cajamadera((.56, .64, z), -8, .34, .28, .14, [('QUESO', .5, .5)], '#e2c08c', False); leo((.56, .64, z + .162), .12, -20, (-.5, -.2))
for x in (-6, -4, -2, 0, 2, 4, 6): B.poste((x, 7.5, -.3), 1.5, .06, (0, 0), x + 20)
for h in (.45, .8, 1.1): B.alambre((-6, 7.44, h), (6, 7.44, h), .02, seed=int(h * 10), r=.004)
casita((2.6, 26, 0), -14, wall='#d8573f', roof='#cfd3d3'); palma((-4.6, 20, 0), 9, 1, 3, 4); palma((-6.4, 24, 0), 8, 1, 7, -3); platano((-2.6, 13, 0), 1.2, 4)
mountains(520, 230, 3, far=.22, haze='#c3cfc4'); mountains(1200, 480, 6, far=.45, haze='#cfd6d4')
fondo('qwantani_morning_puresky', .5, .75); sun(24, -46, 4.6, .8, (1, .82, .58)); area((-.9, -1.6, 1.8), (0, .6, .7), 1.4, 20, (1, .95, .88))
camera((-.02, -1.3, 1.04), (-.02, .8, .77), 35, 5, (0, .55, .75)); EXP = .05
