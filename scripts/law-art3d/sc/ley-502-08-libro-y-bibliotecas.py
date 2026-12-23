from x_c import *
CL = ('#8c2f2a', '#2f6b5a', '#28548a', '#b9853a', '#7a3a5a', '#c8553d', '#e4d4ac', '#3f8a92')
mesa(2.6, .8, 'wood_table_001', '#f0d8b8', .9)
# a travelling library: a painted crate of books on a table in the open air
m = paint('cajon', '#2f8f96', .5, .3, 1.2, .1, '#c9b48a'); m2 = paint('cajon2', '#f1e6c8', .5, .3, 1.2, .1, '#b59a68'); Y = .16
for z in (.012, .305, .598): box((1.0, .24, .024), (-.2, Y, z), m, bev=.004)
for x in (-.71, .31): box((.026, .25, .64), (x, Y, .31), m, bev=.004)
box((1.0, .014, .61), (-.2, Y + .12, .305), m2, bev=0)
libros(-.69, .29, Y - .02, .025, .255, 4, cols=CL); libros(-.69, -.02, Y - .02, .318, .25, 9, cols=CL)
sign('BIBLIOTECA', .84, .13, (-.2, Y - .1, .7), 0, bg='#f6eed8', ink='#1d3557', frame='#b5533c')
L = hoja(1000, 1400, [('Capítulo I', .1, 'serif', .036), ('El río', .15, 'serifi', .04)], tipo=26, y0=.2, y1=.94, seed=3, bg='#f3ead4'); R = hoja(1000, 1400, [], tipo=26, y0=.08, y1=.94, seed=7, bg='#f5edd8')
libro_abierto(L, R, .17, .24, .024, (-.3, -.2, 0), 9, '#7a2a22')
book('Cuentos', (.5, .02, 0), 10, .19, .25, .042, '#214f7a'); book('Poesía', (.505, .02, .042), -5, .18, .24, .036, '#a3432c'); book('Historia', (.5, .015, .078), 8, .17, .23, .034, '#23603f')
leo((.5, .01, .112), .082, -30, (-.4, -.5))
debajo(.76, casita, (-1.9, 8.5, 0), 14, wall='#f0b64a', trim='#f7f0de', shut='#2f7f86', door='#2f7f86') ; debajo(.76, palma, (2.5, 9.5, 0), 7, 1, 5, -2); debajo(.76, palma, (4.6, 13, 0), 9, 1, 8, 2)
debajo(.76, ground, tex('leafy_grass', 1.6, '2k', tint='#a9c95c'), (60, 40), 18); debajo(.76, cesped, (-5, 5, 1.6, 8), [], 60, .12)
fondo('kloofendal_48d_partly_cloudy_puresky', .4, .8); sun(38, -46, 4.2, .6, (1, .88, .68)); area((-1.4, -1.6, 1.5), (0, .1, .2), 1.3, 18, (1, .95, .86)); hojas_sombra((-.3, .5, .5), 38, -46, 6, 1.5, 4, 2)
camera((.04, -1.75, .62), (-.02, .2, .33), 38, 4, (.3, 0, .2)); EXP = .1
