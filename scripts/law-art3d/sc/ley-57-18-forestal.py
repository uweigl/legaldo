from x_d import *
ground(tex('brown_mud_leaves_01', 1.5, '2k'), (14, 12), 4.5, .05)
A = plantas('pachira_aquatica_01'); B = plantas('shrub_04'); C = plantas('calathea_orbifolia_01'); r = random.Random(8); k = 0

for row in range(9):
    y = -.25 + row * .19 + (row // 3) * .24
    for i in range(20):
        x = -2.1 + i * .175 + (.08 if row % 2 else 0) + r.uniform(-.015, .015)
        if row < 3 and .22 < x < .62: continue
        k += 1; P, h = (A, .55) if (row // 3) % 2 == 0 else (B, .5); j = r.randrange(P.n); bolsa_vivero((x, y + r.uniform(-.015, .015), -.01), P, j, .17, .062, h * r.uniform(.6, 1) / P.h[j], k)
for s in (-1.05, 1.0): box((.03, .02, .5), (s, -.36, .22), tex('rough_wood', .4, '1k'), (0, .06 * s, 0), .002)
def cartel(t, x, y, rot):
    grp('c', lambda: (box((.022, .012, .42), (0, .012, -.12), tex('rough_wood', .4, '1k'), bev=.002), box((.24, .012, .1), (0, 0, .12), tex('rough_wood', .5, '1k', tint='#f0e2c4'), bev=.002), sheet(words(900, 360, [(t, .5, 'serifb', .5)], '#efe3c6', '#27401f'), .225, .088, (0, -.0066, .12), (90, 0, 0))), (x, y, .28), rot)
cartel('CAOBA', -.2, -.4, 6); cartel('CEDRO', 1.0, .5, -8)
cr = model('wooden_crate_01', (.42, -.02, 0), 14, .55)
bx = size(cr)
leo((.42, -.03, bx[2][1]), .115, -6, (-.4, -.25))
model('watering_can_metal_01', (.86, -.5, 0), 140, 1)
model('rusted_spade_01', (-.85, -.42, 0), 20, .8)
ojo('cloudy_netted_nursery', .75, .7, .9); sun(28, -52, 3.6, .7, (1, .86, .64))
camera((.1, -2.1, .8), (.12, .3, .3), 45, 3.2, (.2, -.1, .3)); EXP = 0
