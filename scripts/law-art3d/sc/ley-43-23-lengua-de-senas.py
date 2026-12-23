from x_e import *
# a classroom where the letters are hands: cards of the manual alphabet on the desk, the word on the chalkboard
tablones(tex('wood_table_worn' if False else 'oak_veneer_05', .9, '2k', tint='#f6dfbf'), 1.8, .8, 3, y=.1, th=.03, gap=.0015)
F = [('L', (1, 0, 0, 0), 'fuera', '#e8a23a', '#eef3ee'), ('V', (1, 1, 0, 0), 'dentro', '#c8603a', '#f3ecd6'), ('Y', (0, 0, 0, 1), 'fuera', '#8a5a3a', '#e3eef2')]
for (t, f, p, c, b), x, y, a in zip(F, (-.24, -.045, .15), (-.09, -.125, -.095), (9, -3, -11)): sheet(guarda(mano_sena((900, 1200), t, c, b, fing=f, pulgar=p, borde='#2f7a78')), .165, .22, (x, y, .0015), (0, 0, a), .006, .0012, .5)
for i, (x, y, a) in enumerate(((.4, .07, 24), (.405, .075, 15), (.41, .07, 33))): box((.165, .22, .0014), (x, y, .001 + i * .0016), paper('tarj', '#f3ecd6'), (0, 0, R_(a)), 0)
sheet(guarda(mano_sena((900, 1200), 'B', '#d9843a', '#f6e6d9', fing=(1, 1, 1, 1), borde='#c8553d')), .165, .22, (.41, .07, .0068), (0, 0, 33), .004, .0012, .5)


lapiz((.3, -.16, 0), 70, '#2a6fa8'); lapiz((-.1, .07, 0), 10, '#c8402e')
leo((-.36, .2, 0), .09, 32, (.5, -.45))
def g():
    box((9, 8, .1), (0, 2, -.05), tex('worn_tile_floor', 1.6, '2k'), bev=0); w = paint('maul', '#e6cf94', .75, .35, 1, .15, '#bfa878'); box((9, .15, 3.2), (0, 3.7, 1.6), w, bev=0); box((9, .02, 1.0), (0, 3.61, .5), paint('maul2', '#3f8f98', .7, .4, 1, .15, '#d8cda9'), bev=0)
    b = tiza(1800, 760, [('Lengua de señas', .5, .33, .3, 0), ('Hoy aprendemos el alfabeto', .5, .7, .13, 0)]); sheet(b, 3.0, 1.27, (.1, 3.3, .95), (90, 0, 0), rough=.8, n=2); fr = tex('oak_veneer_05', .9, '2k', tint='#c9a070')
    for s in (-1, 1): box((3.12, .05, .06), (.1, 3.3, .95 + s * .665), fr); box((.06, .05, 1.39), (.1 + s * 1.53, 3.3, .95), fr)
    box((2.9, .09, .02), (.1, 3.26, .5), fr)
    for x, y, a in ((-1.35, 1.9, 186), (1.45, 1.9, 172)): model('SchoolDesk_01', (x, y, 0), a, .9)
debajo(.7, g)
fondo2('small_empty_house', .1, .45, .45); area((-1.9, .3, 1.5), (0, .1, 0), .4, 60, (1, .89, .7)); celosia_sombra((-1.15, .22, .9), (0, .1, 0), 1.2, 1.1, 8, .62); area((.9, -1.2, 1.3), (0, .3, .1), 1.1, 13, (.93, .96, 1)); area((-.8, 1.4, 1.7), (.1, 3.6, .9), .8, 60, (1, .93, .82))
camera((.03, -.98, .43), (.03, .12, .165), 36, 3.6, (-.0, -.02, .04)); EXP = .1
