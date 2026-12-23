from x_e import *
# a building site at seven in the morning: helmet and gloves on the cement, the signed contract clipped to the post, Leo on the blocks
T = tex('rough_concrete', .7, '2k'); r = random.Random(2)
def blq(x, y, z, a=0): return grupo(lambda: [box((.39, .03, .19), (0, s * .06, .095), T) for s in (-1, 1)] + [box((.03, .12, .188), (k * .18, 0, .095), T) for k in (-1, 0, 1)], (x, y, z), a)
ground(tex('sandy_gravel', 2, '2k', tint='#f1dcc0'), (60, 40), 16, .05)
for j in range(8):
    for i in range(10):
        if j > 2 + (i < 7) + (i < 6) + (i < 4) * 2 + (i < 2): continue
        blq(-3.0 + i * .4 + (.2 if j % 2 else 0), 2.6, j * .2, r.uniform(-.5, .5))
for i in range(4): model('cement_bag', (-.72 + r.uniform(-.03, .03), .75, i * .155), 82 + r.uniform(-7, 7), 1)
Z = size(model('cement_bag', (-.72, .75, .62), 84, 1))[2][1]; print('Z', Z)
casco((-.74, .68, Z - .012), 22, '#f2b01c', 1.12); model('garden_gloves_01', (-.5, .58, Z - .008), 160, .9)
for i in range(3):
    for j in range(3 - (i == 2)): blq(.52 + i * .13 - .0, .95 + .02 * i, j * .2, 90 + r.uniform(-3, 3)) if False else blq(.62, .8 + i * .15, j * .2, r.uniform(-3, 3))
blq(1.06, .85, 0, 8); blq(1.08, .85, .2, -4); leo((.58, .8, .6), .135, -26, (-.55, .05)); model('modified_thermos', (1.06, .84, .4), 210, 1.1)
ps = tex('wood_planks_dirt', .9, '1k'); box((.1, .1, 2.6), (-.02, 1.15, 1.3), ps); cl = grupo(lambda: (model('clipboard', (0, 0, 0), 0, 1.15), sheet(doc([('g', .06), ('t', 'CONTRATO', .11, 'sansb'), ('t', 'DE TRABAJO', .085, 'sansb'), ('g', .02), ('f', 'Oficio:', 'albañil', .045), ('f', 'Horario:', '8 horas', .045), ('p', 4, .028), ('g', .02), ('s', ['Empleador', 'Trabajador'])], 1100, 1450), .235, .305, (0, -.012, .009))))
cl.rotation_euler = (R_(90), R_(-3), 0); cl.location = (-.02, 1.085, 1.12)
for x in (1.5, 2.3): box((.09, .09, 2.5), (x, 2.7, 1.25), ps)
box((1.2, .05, .16), (1.9, 2.64, 2.1), ps, (0, R_(4), 0)); [lathe([(.007, 0), (.007, 2.4)], (-2.9 + .12 * k, 2.6, .6), tex('rusty_metal_02', .5, '1k'), 8) for k in range(4)]
casita((4.2, 12, 0), -8, wall='#7cc3bd', door='#c8553d'); platano((1.2, 6.5, 0), 1.35, 3); platano((2.7, 7.2, 0), 1.2, 9); platano((-.8, 6.4, 0), 1.45, 6); palma((.9, 13, 0), 7.5, 1, 4); palma((-2.6, 16, 0), 9.5, 1, 7); mountains(400, 150, 3, far=.4)
sky('kloofendal_43d_clear_puresky', .55, 60); sun(24, -50, 5.6, .6, (1, .82, .58)); area((1.6, -1.6, 1.8), (0, .8, .7), 1.2, 30, (1, .95, .88))
cemento_es(); camera((.2, -1.95, 1.12), (.03, .9, .87), 36, 4, (.0, .8, .8)); EXP = -.05
