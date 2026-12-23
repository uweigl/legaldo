from x_a import *
import x_b, x_e
# 2000s: three school bags in a row on the same bench of a gallery: every child, the same rights
box((9, 3.2, .1), (0, -.4, -.05), tex('floor_pattern_02', 1.4, '2k', tint='#fff2e0'), bev=0)
pared_tablas('#e9a06a', 9, 3.4, 1.2, 0, [(-1.45, 1.5, 1.05, 1.35)]); ventana(-1.45, 1.5, 1.05, 1.35, 1.2, 0, '#f6efe0', (1, 1), 60, shut='#2f7f7c')
puerta(2.75, 1.2, 1.0, 2.25, '#2f7f7c', 0) if False else None
wd = tex('wood_planks', 1, '2k', tint='#ffe2b8')
box((2.2, .4, .05), (.35, .62, .46), wd, bev=.008); [box((.06, .36, .44), (.35 + s * .95, .62, .22), wd, bev=.006) for s in (-1, 1)]; box((2.1, .035, .16), (.35, .84, .78), wd, bev=.006); [box((.05, .04, .5), (.35 + s * .95, .84, .7), wd, bev=.006) for s in (-1, 1)]
for i, (x, c) in enumerate(((.0, '#d8492e'), (.37, '#2f6fb0'), (.73, '#e8b23a'))): x_e.mochila((x, .66, .487), -8 + 9 * i, c, 1.0)
# one hook each
box((1.7, .025, .12), (.35, 1.165, 1.62), wd, bev=.005)
for i in range(3): x = -.15 + i * .5; tubo([(x, 1.15, 1.63), (x, 1.09, 1.61), (x, 1.075, 1.65)], .007, plain('gancho', '#8d8378', .35, 1))
model('fishermans_hat', (.85, 1.06, 1.42), 0, .9, tilt=(78, 0)); 
leo((1.07, .58, .487), .115, -26, (-.5, .1))
model('potted_plant_01', (-1.0, .75, 0), 20, 1.0); model('potted_plant_02', (2.2, .7, 0), 60, 1.1)
b = model('baseball_01', (.05, .1, .0), 0, 1); mango((1.36, .5, .487), (80, 0, 30), 1, 2)
def casa_(): pass
cuaderno((.4, .46, .487), 14, '#1f7f5a', 'Mis derechos', .165, .21, .01)
sky('kloofendal_48d_partly_cloudy_puresky', .5, 120); sun(30, 46, 4.8, .6, (1, .82, .58)); sombra_palma((3.4, -4.2, 4.4), (0, 0, 2.6), 1.3, 4); area((-1.6, -2.2, 1.9), (.3, .6, .6), 1.4, 30, (1, .93, .84))
camera((-.5, -1.95, 1.15), (.24, .8, .84), 38, 3.8, (.3, .55, .65)); EXP = .25
