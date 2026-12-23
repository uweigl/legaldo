from x_b import *
# a cacao warehouse in San Francisco de Macoris: two chairs face to face, a third at the head, the award between them
fl = tex('concrete_floor_01', 2, '2k', tint='#f6e6d0'); box((12, 14, .05), (0, 3, -.025), fl, bev=0)
bl = tex('blue_plaster_weathered', 2.4, '2k', tint='#f0fffa'); Y = 4.2
for a, b, z0, z1 in ((-6, -.75, 0, 4), (1.45, 6, 0, 4), (-.75, 1.45, 2.7, 4)): box((b - a, .2, z1 - z0), ((a + b) / 2, Y, (z0 + z1) / 2), bl, bev=0)
box((.2, 9, 4), (-3.6, 0, 2), bl, bev=0); tr = paint('trr', '#c8553d', .5, .4, 1.2, .12, '#a08a62'); [box((.12, .26, 2.75), (.35 + s * 1.12, Y - .02, 1.37), tr) for s in (-1, 1)]; box((2.4, .26, .12), (.35, Y - .02, 2.74), tr)
# sacks in stacks
r = random.Random(4)
for x, y, n, rt in ((-2.7, 3.2, 6, 4), (-1.75, 3.35, 5, -5), (-2.75, 2.2, 5, 8), (2.3, 3.3, 6, 3), (3.2, 3.2, 5, -4), (2.75, 2.35, 3, 12)):
    for k in range(n): saco((x + r.uniform(-.03, .03), y + r.uniform(-.03, .03), k * .2), rt + r.uniform(-5, 5) + (180 if k % 2 else 0), 1.05, None, k + int(abs(x) * 10))
saco((-.62, 2.75, .26), 8, 1.0, 'CACAO', 5, True)
# the crate as a table, chairs
wd = tex('weathered_brown_planks', .8, '2k', tint='#ffe0b4')
with grp((.3, .55, 0), 4):
    for z in (.09, .22, .35, .48): [box((.8, .02, .11), (0, s * .29, z), wd, bev=.004) for s in (-1, 1)]; [box((.02, .58, .11), (s * .4, 0, z), wd, bev=.004) for s in (-1, 1)]
    [box((.84, .118, .022), (0, -.245 + q * .1225, .55), wd, bev=.004) for q in range(5)]
    with grp((-.08, -.06, .562), 5, s_=1.35): carpeta(['LAUDO', 'ARBITRAL'], (0, 0, 0), 0, '#8d2f2a', n=12, lab='#f7f0dc'); pick('stationery_supplies', 'pen_fancy', (.03, -.1, .0195), 60)
    with grp((.27, .1, .562)): lathe([(0, 0), (.05, 0), (.09, .035), (.094, .045), (.086, .036), (.048, .008), (0, .008)], (0, 0, 0), tex('teak_veneer', .3, '1k', tint='#b98a5a'), 48); gm = NT('grano'); gm.l(gm.ramp(gm.noise(gm.map(), 40, 6), [(.3, '#4a2212'), (.7, '#7d4526')]), gm.b.inputs['Base Color']); gm.set(Roughness=.6); [ball(.0105, (q * math.cos(a), q * math.sin(a), .02 + .016 * r.random() + .012 * (1 - q / .07)), gm.mat, (1.25, .8, .55), (r.uniform(-.5, .5), r.uniform(-.5, .5), a), 2) for a, q in [(r.uniform(0, 6.28), .07 * math.sqrt(r.random())) for _ in range(90)]]
silla((-.62, .5, 0), 84, '#ffffff'); silla((1.24, .62, 0), -82, '#ffffff'); silla((.36, 1.5, 0), -4, '#8fc6ff')
leo((.36, 1.4, .43), .15, 10, (-.1, -.6))
# light from the yard
tierra('leafy_grass', 1.6, '#b4d068', (90, 60), 34.5, z=-.05); platano((-.7, 8.2, 0), 1.2, 4); platano((1.7, 9.4, 0), 1.2, 7); palma((.7, 19, 0), 8.6, 1, 3, 3); hd('kloofendal_43d_clear_puresky', .3, .8)
sun(32, 192, 6, .7, (1, .84, .6)); area((-2.4, -2.6, 3.2), (.3, .6, .5), 2.2, 150, (1, .92, .8)); area((2.8, -.6, 3.4), (1.5, 2.6, .8), 1.6, 70, (1, .9, .76))
camera((-.42, -2.4, 1.6), (.3, .8, .68), 40, 4, (.3, .5, .6)); EXP = .35
