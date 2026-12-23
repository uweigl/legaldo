from x_e import *
import x_b as B
# a shop with its doors chained shut and a notice on the leaf: Leo on a crate keeps the folder with the proofs
pl = paint('pf34', '#e9b04c', .62, .5, .8, .2, '#cdb48a'); tr = paint('tf34', '#f3ecda', .5, .4, 1.2, .15, '#a18f70'); dr = paint('df34', '#2b7f86', .5, .55, 1.4, .2, '#a88a5a'); fe = plain('hierro34', '#2a2a2c', .45, .9)
for i in range(20):
    z = .1 + i * .155
    for a, b in ((-3.6, -.72), (.72, 3.6)): box((b - a, .03, .162), ((a + b) / 2, 1.0, z), pl, (R_(-6), 0, 0), .003)
box((1.5, .03, .9), (0, 1.0, 2.75), pl, bev=0)
for x in (-.7, .7): box((.12, .1, 2.2), (x, .96, 1.1), tr)
box((1.56, .11, .14), (0, .955, 2.24), tr)
for s in (-1, 1):   # two plank leaves with cross rails
    for k in range(4): box((.153, .035, 2.12), (s * (.085 + k * .157), .985, 1.08), dr, bev=.004)
    for z in (.4, 1.72): box((.6, .03, .13), (s * .32, .955, z), dr, bev=.005)
    B.torus(.034, .0065, (s * .13, .935, 1.12), fe, (90, 0, 0)); box((.05, .012, .12), (s * .13, .962, 1.14), fe, bev=.002)
c = plain('cad34', '#8f9296', .3, 1)
B.cadena([(-.13, .915, 1.1), (-.07, .9, 1.04), (0, .895, 1.015), (.07, .9, 1.04), (.13, .915, 1.1)], .042, .0052, c)
B.cadena([(-.13, .925, 1.13), (0, .91, 1.115), (.13, .925, 1.13)], .042, .0052, c)
B.candado((0, .875, .915), 0, (0, 0), 1.9)
hoja([('g', .05), ('t', 'AVISO', .17, 'sansb', '#9c1f1c'), ('g', .02), ('t', 'PROHIBIDO', .1, 'sansb'), ('t', 'VENDER', .1, 'sansb'), ('g', .03), ('p', 3, .034), ('p', 2, .034)], (-.34, .95, 1.42), 0, .3, .4, .012, (90, 0))
box((9, 1.3, .16), (0, .45, -.08), tex('concrete_floor_worn_001', 2, '2k', tint='#efe2cf'), bev=.02)
wd = tex('wood_planks', .8, '1k', tint='#d9b07c')
for z in (.07, .2, .33): box((.5, .36, .11), (.5, .48, z), wd, (0, 0, -.12), .006)
leo((.5, .47, .386), .13, -20, (-.5, .1))
f = B.carpeta('MIS PAPELES', (.06, .5, .19), 6, '#c23b2c', n=12); f.rotation_euler = (R_(74), 0, R_(6)); f.scale = (1.25,) * 3
model('potted_plant_02', (-1.12, .62, 0), 20, .8)
sky('kloofendal_48d_partly_cloudy_puresky', .42, 60); sun(30, -40, 5.6, .6, (1, .82, .58)); sombra_palma((-1.9, -2.0, 2.7), (0, 20, 30), 1.0)
box((1.4, .02, 2.2), (0, 1.04, 1.1), plain('negro34', '#0c0f10', .9), bev=0)
camera((-.12, -1.95, .98), (.03, .8, .74), 34, 4, (.1, .8, .9)); EXP = 0
