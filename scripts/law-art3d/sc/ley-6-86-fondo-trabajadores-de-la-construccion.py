from x_a import *
# a building site at the end of the day: helmet and jar on the half-built block wall
box((24, 20, .1), (0, 8, -.85), tex('dry_ground_rocks', 2.2, '1k'), bev=0)
for lv in range(4):
    for i in range(12): bloque((-2.2 + i * .4 + (.2 if lv % 2 else 0), .12, -.8 + lv * .2), 0)
for i in (0, 1, 2, 3): bloque((-1.75 + i * .4 - .02, .12, 0), 0)
casco_obra((.05, .1, -.004), 34, '#f0a400', 1.12); tarro((.3, .06, -.005), '1 %', 1.3, 80)
bloque((-.13 - .42, .12, .2), 0)
rs = tex('rusty_metal_02', .4, '1k'); r = random.Random(2)
for i in range(4): x = -1.15 + i * .5 if i < 2 else .82 + (i - 2) * .4; tubo([(x, .12, -.2), (x + r.uniform(-.02, .02), .12, .6), (x + r.uniform(-.06, .06), .12 + r.uniform(-.05, .05), 1.1 + r.uniform(0, .25))], .0075, rs)
model('trowel_01', (-.45, .05, .392), 20, 1) if False else None
# concrete frame of the building behind, scaffolding of poles, sacks
cc = tex('concrete_wall_006', 1.8, '1k')
for x in (-3.6, -.6, 2.4, 5.4):
    for y in (6, 9.5): box((.3, .3, 6), (x, y, 2.2), cc)
for z in (1.9, 4.6): box((10, 4.4, .22), (.9, 7.8, z), cc)
wd = tex('raw_plank_wall', 1, '1k', tint='#e0c090'); [cyl(.045, 2.7, (x, 5.7, -.8), wd) for x in (-2.8, -1.9, -1.2, .2, 1.1, 1.8, 3.3, 4.2)]; [tubo([(x + dx, 6 + dy, 4.7), (x + dx * 1.3, 6 + dy, 5.6)], .012, rs) for x in (-3.6, -.6, 2.4) for dx in (-.09, .09) for dy in (-.09, .09)]
model('cement_bag', (1.6, 3.0, -.8), 80); model('cement_bag', (1.63, 3.02, -.63), 96); model('cement_bag', (1.6, 3.0, -.46), 84)
sign(['FONDO DE', 'PENSIONES'], .62, .3, (-.95, -.02, -.02 + .33) if False else (-.55, .0, .562), 3, '#f3ead2', '#1d3557', 'sans', '#c8562c', .8)
palma((5.4, 16, -.8), 8, 1, 3, 3); palma((-6.6, 14, -.8), 8.5, 1, 6, -4)
leo((.52, .12, -.004), .08, -38, (-.4, -.1))
fondo('qwantani_late_afternoon_puresky', .42, .85); sun(20, -52, 5, .7, (1, .74, .46)); area((.9, -1.6, 1.0), (0, .1, .1), 1.4, 9, (1, .9, .8))
camera((-.08, -1.95, .55), (-.14, .1, .27), 38, 3.4, (.0, .05, .1)); EXP = .1
