from x_b import *
# sunrise over an empty pasture: the cut wire, the bell that was Paloma's, the rope
poste((0, 0, -.35), 1.5, .068, (1, -2), 3); poste((1.02, .12, -.35), 1.38, .06, (-1, 3), 8); poste((-2.4, .5, -.35), 1.45, .06, (2, 1), 5); poste((2.9, .5, -.35), 1.4, .06, (0, -2), 9)
m = plain('alambre', '#a08c78', .45, .8)
def cabo(q):   # a cut end that has sprung back
    tube(q, .0026, m); tube([(x, y + .004, w + .004) for x, y, w in q], .0026, m)
    for k in (1, 2, 3):
        x, y, w = q[k]; [tube([(x - .012 * d, y - .008, w + .014), (x, y, w), (x + .012 * d, y + .008, w - .014)], .0019, m, smooth_=False) for d in (-1, 1)]
for z in (.32, .64, .96):
    alambre((0, -.07, z), (-2.4, .43, z - .02), .03, seed=int(z * 10), r=.0021); alambre((1.02, .05, z - .01), (2.9, .43, z), .02, seed=3, r=.0021)
    cabo([(.02, -.07, z), (.14, -.09, z + .02), (.27, -.13, z - .03), (.36, -.16, z - .13), (.35, -.14, z - .22), (.28, -.12, z - .23)]); cabo([(1.0, .05, z - .01), (.88, .02, z + .02), (.75, -.03, z), (.66, -.06, z - .09), (.66, -.06, z - .18), (.72, -.04, z - .21)])
    for x, y in ((0, 0), (1.02, .12)): torus(.07 if x == 0 else .062, .0022, (x, y, z), m, (3, 2, 0))
R = random.Random(3)
for k in range(9): a_, b_ = .068 + R.uniform(-.008, .008), .17 + R.uniform(-.015, .015); soga([(1.0 + a_ * math.sin(t) + R.uniform(-.004, .004), .035 - k * .0045, .66 + b_ * math.cos(t)) for t in [2 * math.pi * q / 14 for q in range(14)]], .0075, closed=True)
soga([(1.0, -.03, .5), (1.02, -.04, .34), (1.06, -.03, .2), (1.03, -.05, .08)], .0075); tube([(1.0, .06, .835), (1.0, -.05, .85)], .005, acero())
# cow bell on its strap, hanging from a nail
br = NT('bronce'); br.l(br.ramp(br.noise(br.map(), 30, 8, .7), [(.35, '#5c4322'), (.65, '#b88a3e')]), br.b.inputs['Base Color']); br.set(Metallic=.9, Roughness=.38); br.bump(br.noise(br.map(), 60, 6), .25, .002)
with grp((-.03, -.115, .5), 14, (4, 0), 1.25):
    o = lathe([(.0, .118), (.03, .118), (.04, .108), (.048, .06), (.062, .005), (.064, 0), (.059, .002), (.045, .06), (.036, .1)], (0, 0, 0), br.mat, 64); o.scale = (1, .68, 1); ball(.011, (0, 0, .004), acero()); tube([(0, 0, .1), (0, 0, .01)], .002, acero())
    tube([(-.018, 0, .112), (-.017, 0, .135), (0, 0, .142), (.017, 0, .135), (.018, 0, .112)], .004, br.mat); lt = leather('cincha', '#6b3f20')
    s = tube([(0, -.002, .134), (-.026, .0, .19), (-.024, .012, .3), (0, .02, .345), (.024, .012, .3), (.026, 0, .19), (0, -.002, .134)], .0105, lt); s.scale = (1, .35 if False else 1, 1)
tube([(-.02, -.02, .92), (-.028, -.12, .935)], .004, acero())
leo((.03, .0, 1.145), .105, 24, (-.2, -.2))
# a proper pasture
with grp((0, 0, 0)): ground(tex('leafy_grass', 1.6, '2k', tint='#b9c96c'), (140, 100), 40, .05); 
cesped((-3.6, 3.6, -1.0, 7), [(-.05, .75, -.7, -.2)], 170, .11, dry=.2); scatter('grass_medium_01', 60, (-6, 6, 1.5, 12), (), (.8, 1.3))
palma((3.2, 20, 0), 8.6, 1, 3, 4); palma((-9.5, 34, 0), 11.5, 1, 8, -3); casita((-13, 46, 0), 14, wall='#cf8d6a', roof='#cfd3d3'); platano((5, 22, 0), 1.3, 4); platano((3.4, 24, 0), 1.2, 7); mountains(520, 300, 3, far=.22, haze='#c3cfc4'); mountains(1200, 760, 6, far=.45, haze='#cfd6d4')
hd('qwantani_sunrise_puresky', .5, .6); sun(13, -48, 5, .8, (1, .74, .45)); area((-1.2, -2.6, 1.8), (0, 0, .8), 1.6, 22, (1, .9, .8))
camera((.1, -2.5, 1.0), (.42, 0, .95), 41, 2.8, (-.02, -.06, .8)); EXP = .1
