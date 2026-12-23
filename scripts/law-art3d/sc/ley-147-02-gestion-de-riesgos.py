from x_c import *
mesa(2, .8, 'wood_table_worn', None, .9); fondo('shudu_lake', .15, .55)
# window
wl = paint('mtorm', '#e7a86a', .6, .5, .8, .2, '#cbbd9f'); y = .95; wd = paint('mverde', '#3f7f78', .5, .5, 1, .15, '#a08a66')
for s, l in (((2.4, .12, 3.2), (-1.95, y, .6)), ((2.4, .12, 3.2), (1.95, y, .6)), ((1.5, .12, 1.1), (0, y, -.43)), ((1.5, .12, 1.2), (0, y, 1.55))): box(s, l, wl, bev=0)
box((1.6, .22, .05), (0, y - .06, .13), wd); 
for x in (-.76, -.0, .76): box((.07, .09, .9), (x, y - .02, .56), wd)
box((1.6, .09, .07), (0, y - .02, .96), wd); gl = vidrio('#e6f2f4', .06); box((1.5, .004, .82), (0, y, .54), gl, bev=0)
tp = col('cinta', '#d9c79a', .6)
for cx in (-.38, .38):
    for a in (48, -48): box((1.02, .002, .045), (cx, y - .004 - (.003 if a > 0 else 0), .54), tp, (0, rad(a), 0), 0)
r = random.Random(4)
for i in range(900): x, z = r.uniform(-.74, .74), r.uniform(.16, .93); ball(r.uniform(.002, .006), (x, y - .003, z), gl, (1, .5, r.choice((1, 1.2, 2.6))), sub=2)
debajo(1.0, ground, tex('grass_path_2', 2, '1k', tint='#8a9a8a'), (60, 60), 32, .1); debajo(1, palma, (-1.6, 7, 0), 4.2, 1, 3, 14); debajo(1, palma, (2.4, 9, 0), 5.2, 1, 5, 17); debajo(1, platano, (.7, 5.5, 0), 1, 4)
pon('Lantern_01', (-.33, .08, 0), 30, 1); flame((-.33, .08, .1), 2.0, 5)
pon('plastic_bottle_gallon', (.42, .22, 0), 25, 1); pon('plastic_bottle_gallon', (.6, .12, 0), -20, 1); lata((.32, .0, 0), '#b5382a'); lata((.4, -.05, 0), '#d99a2b'); lata((.365, -.01, .106), '#2f6b4f')
pon('signal_flashlight', (-.52, -.02, 0), 18, 1.15); vela((-.5, .2, 0), .1, .08, True, 1.2); pon('cassette_player', (-.06, .3, 0), 8, 1.0) if False else None
sheet(hoja(900, 1200, [('PLAN DE EMERGENCIA', .1, 'sans', .046, '#a3261c'), ('Agua', .25, 'serif', .05, None, .3), ('Comida', .37, 'serif', .05, None, .34), ('Radio', .49, 'serif', .05, None, .31), ('Linterna', .61, 'serif', .05, None, .35), ('Documentos', .73, 'serif', .05, None, .415), ('Medicinas', .85, 'serif', .05, None, .385)], y0=.17, y1=.89, rows=6), .21, .28, (.02, -.16, .001), (0, 0, 9), .015); lapiz((.17, -.12, 0), 28)
leo((.1, .16, 0), .07, -30, (-.5, -.15))
area((-1.5, -1.6, 1.5), (0, .1, .1), 1.4, 9, (1, .85, .68)); area((0, .75, 1.0), (0, 0, .1), .8, 5, (.62, .78, 1))
camera((.02, -1.2, .46), (0, .15, .19), 40, 2.8, (.06, .05, .16)); EXP = 1.15
