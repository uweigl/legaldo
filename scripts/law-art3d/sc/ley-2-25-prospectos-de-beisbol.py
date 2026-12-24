from x_c import *
import x_a as A, x_e as E5
# a dugout bench at the academy: the contract, read first; the maths copybook beside the ball
bn = tex('green_rough_planks', 1.0, '2k', tint='#cfe9d8')
for k in range(4): box((3, .135, .04), (0, -.2 + k * .142, -.02), bn, bev=.006)
for x in (-1.3, 1.3): cyl = A.cyl(.04, 3, (x, .75, -.6), paint('poste2', '#f2efe4', .5, .4))
E5.hoja([('t', 'CONTRATO', .085, 'sansb'), ('t', 'Liga de Verano', .05, 'sansb'), ('g', .015), ('p', 5, .024), ('t', 'Escuela: sí', .05, 'sansb', '#1f7a4c'), ('t', 'Dieta: sí', .05, 'sansb', '#1f7a4c'), ('p', 4, .024), ('g', .02), ('s', ['Jugador', 'Madre'])], (-.13, .0, .02), 7, .27, .35, .014, (14, 0))
A.boli((.06, -.17, 0), 70, '#1d4e9e'); A.cuaderno((.21, -.06, 0), -12, '#e2a51f', 'MATEMÁTICAS', sub='Junior')
pon('baseball_01', (-.4, -.1, 0), 40, 1); pon('baseball_bat', (-.93, .24, .005), 84, 1, tilt=(-88, 0))
leo((.38, .16, 0), .112, -24, (-.5, -.35))
fondo('pretoria_gardens', .22, .8); sun(24, -52, 4.6, .6, (1, .8, .54)); area((1, -1.3, 1.3), (0, 0, .1), 1.2, 9, (1, .95, .88))
g = ground(tex('baseball_playground', 2.2, '2k', tint='#ffcaa0'), (60, 14), 6, .006); g.location.z = -.55 if hasattr(g, 'location') else 0
for x, y, r in ((-1.5, 9, .22), (3.6, 9.5, .22)): smooth(bevel(box((.4, .4, .09), (x, y, -.5), paint('lona', '#efe7d6', .8, .75, 6, .4, '#b98a62'), (0, 0, .3), 0), .03, 8))
gr = ground(tex('leafy_grass', 2, '1k', tint='#a9c95c'), (90, 40), 33, .05); gr.location.z = -.54
sign(['ACADEMIA', 'DE BÉISBOL'], 5, 1.7, (-1.6, 24, 1.2), 0, '#1f5f46', '#fbf6e8', 'sans', '#fbf6e8', .62)
for x in range(-9, 10, 3): box((2.96, .06, 1.5), (x, 24.4, .2), tex('wood_planks', 1, '1k', tint='#7fb8a0'), bev=.01)
palma((-6, 30, -.5), 10, 1, 3); palma((7.5, 28, -.5), 11, 1, 8); palma((11, 34, -.5), 11, 1, 11); monte = mountains(700, 90, 4)
camera((.0, -1.12, .42), (.0, .2, .185), 34, 3.6, (0, 0, .06)); EXP = .1
