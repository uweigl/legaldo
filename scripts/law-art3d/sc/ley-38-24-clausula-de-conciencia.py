from x_a import *
import x_c as C
# the radio desk after the programme: the microphone, the notebook, and a letter that begins with the word conscience
tablones(tex('wood_table_001', 1.4, '2k', tint='#ffe8c8'), 3, 1.3, 7, y=.22)
pared_tablas('#2f6f86', 6, 3.2, 1.05, -.8, [(-.66, 1.42, .8, .85)], wear=.25); ventana(-.66, 1.42, .8, .85, 1.05, -.8, '#f6efe0', (1, 0), 0)
P = words(1050, 1100, [('Señor director:', .12, 'serifi', .08, None, .38), ('CLÁUSULA', .32, 'serifb', .095, '#1d3557'), ('DE CONCIENCIA', .47, 'serifb', .095, '#1d3557'), ('~', .62, 'x', .013, '#5a564c', .5, 4), ('Ley 38-24', .88, 'sans', .08, '#b3151d')], '#fbf6e8', '#23201c', None, 2)
sheet(P, .31, .325, (-.12, .0, .042), (13, 0, 7), .012, .001); box((.25, .05, .06), (-.136, .125, .028), wood('atril38', '#5a2c14', '#8a4e28', '#b0703c'), (0, 0, R_(7)), .004); X_ = None
import x_d as X
X.pluma((.1, -.16, .004), 62)
C.microfono((-.45, .26, 0), 14, 1.15)
def cartel():
    box((.3, .05, .1), (0, 0, .05), plain('caja38', '#2a1512', .4), bev=.01); sheet(words(1200, 400, [('EN EL AIRE', .5, 'sans', .5, '#fff1d8')], '#c4241f'), .28, .084, (0, -.0262, .05), (90, 0, 0), glow=1.6, n=2)
grupo(cartel, (.05, .46, 0), 4, 1.15)
cuaderno((.36, .2, 0), -12, '#1d3557', None, .24, .19, .03); cuaderno((.36, .205, .03), -6, '#c8782a', None, .22, .175, .022); leo((.36, .21, .052), .105, -20, (-.5, -.3))
C.audifonos((.13, .0, 0), 24, '#23262a', .8) if False else None
taza((.27, -.08, 0), 40, '#f3efe6', True, .95)
C.patio(-1.2, 7, 4); fondo('qwantani_late_afternoon_puresky', .45, .8); sun(28, -42, 3.8, .6, (1, .82, .56)); area((1.2, -1.4, 1.5), (0, .1, .1), 1.4, 17, (1, .94, .86)); area((-1, .4, 1.3), (0, .6, .3), .6, 6, (1, .8, .6))
camera((-.02, -1.28, .55), (-.02, .13, .17), 38, 5, (-.05, .0, .1)); EXP = .1
