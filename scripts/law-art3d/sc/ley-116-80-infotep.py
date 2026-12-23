from x_b import *
# the bench of a trade-school workshop: vice, tools, a half-made piece, the course notebook
hd('workshop', .47, .9, '4k')
box((2.2, .7, .06), (0, 0, -.03), tex('wood_table', .9, '2k', tint='#ffe2bc'), bev=.008)
v = pick('bench_vice_01', 'bench_vice', (-.27, .05, 0), -66, 1.05); print('ST', size(v))
model('metal_tool_chest', (.42, .3, 0), -14, .62)
model('combination_wrench', (.06, -.18, .002), 35, 1); model('wooden_hammer_01', (.02, -.05, .012), 70, 1, tilt=(-90, 0)); model('pliers', (.18, -.05, .004), -30, 1); model('measuring_tape_01', (-.36, -.17, 0), 25, 1)
with grp((.2, -.17, 0), -12): book(('TALLER',), (0, 0, 0), 0, .15, .21, .016, '#27527a', '#f4ead0', sub=('Cuaderno de prácticas',))
pick('stationery_supplies', 'pencil_used', (.21, -.17, .0185), 60)
casco((-.62, .24, 0), 30, (0, 0), '#e8b21a')
leo((.1, .19, 0), .083, 4, (-.4, -.25)); model('modified_thermos', (.72, .1, 0), 40, .9)
r = random.Random(2)
for i in range(38):   # filings and shavings
    x, y = r.gauss(-.17, .07), r.gauss(-.14, .035); tube([(x, y, .002), (x + r.uniform(-.008, .008), y + .004, .006), (x + r.uniform(-.01, .01), y + r.uniform(-.01, .01), .002)], .0006, acero())
sun(38, 48, 3.4, 1, (1, .88, .7)); area((-1.4, -.9, 1.3), (0, 0, .1), .8, 14, (1, .92, .8))
camera((-.12, -1.12, .42), (.0, .05, .135), 40, 2.8, (-.03, -.05, .1)); EXP = .1
