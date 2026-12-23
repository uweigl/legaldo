from x_b import *
# a gallery table in the morning: the code, the will, the rings, the house keys; the yard behind
mesa('wood_table_large', 1.8, .95, 1.1, '#ffe6cc')
with grp((-.185, -.0, 0), 15): book(('CÓDIGO CIVIL',), (0, 0, 0), 0, .19, .27, .062, '#123a2a', '#dcb765')
llavero((-.125, -.09, .0625), 62, ['CASA'])
papel([('CONTRATO DE COMPRAVENTA', .1, 'serifb', .04), ('~', .2, 'x', .012, '#5b4a38', .5, 24)], (.225, .0, .003), 9, curl=.02, seed=3)
papel([('TESTAMENTO', .1, 'serifb', .056), ('~', .2, 'x', .012, '#5b4a38', .5, 21), ('~', .86, 'x', .012, '#5b4a38', .3, 1)], (.105, -.11, .0075), -12, curl=.02, stain=5)
anillo((.055, -.125, .0092)); anillo((.0735, -.118, .0115), (12, 8, 0), .0088)
pick('stationery_supplies', 'pen_fancy', (.165, -.16, .009), 62)
taza((.36, .12, 0), 40)
leo((.17, .24, 0), .068, -36, (-.35, -.4))
casita((-1.9, 8.8, -1.5), 14, wall='#d9a441', roof='#cdb8a8', door='#2f6f78'); palma((1.5, 12, -.9), 7.6, 1, 3, 2); palma((3.4, 17, -.9), 9.5, 1, 6, -3); platano((1.9, 5.4, -.9), 1.05, 4); platano((2.9, 6.6, -.9), 1.15, 9)
tr = paint('trr', '#efe6d0', .5, .5, 1.2, .12, '#8d7a58'); box((5, .07, .07), (0, 1.25, -.02), tr); [box((.04, .04, .8), (-2.4 + k * .16, 1.25, -.45), tr) for k in range(32)]; box((.11, .11, 3), (.72, 1.25, .5), tr)
tierra('leafy_grass', 1.6, '#a9c95c', (80, 60), 28, z=-.92); hd('kloofendal_43d_clear_puresky', .5, .5)
sun(27, 58, 4.6, .7, (1, .82, .58)); camera((-.03, -.93, .33), (.03, .05, .135), 46, 3.5, (-.06, -.05, .06)); EXP = .2
