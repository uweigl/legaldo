from x_a import *
# four steps of coral stone: the four levels of justice
st = tex('coral_stone_wall', 1.7, '2k', tint='#ffffff'); T = ('JUZGADO DE PAZ', 'PRIMERA INSTANCIA', 'CORTE DE APELACIÓN', 'SUPREMA CORTE')
for k, t in enumerate(T): box((9, 5 - k * .42, .2), (0, 2.5 + k * .42 / 2 + 0, .1 + k * .2), st, bev=.018); calco(t, 1.6, .15, (0, k * .42 - .0015, .1 + k * .2), '#3a1408', 'serifb')
box((20, 6, .1), (0, -2.9, -.05), tex('patterned_cobblestone', 1.6, '2k'), bev=0)
# portico: columns, ochre wall, tall green doors
wt = tex('white_plaster_02', 2, '2k', tint='#fff6e6')
for x in (-2.5, -1.15, 1.15, 2.5): lathe([(.26, 0), (.26, .08), (.22, .14), (.19, .2), (.165, 3.0), (.2, 3.06), (.24, 3.16), (.24, 3.24)], (x, 2.05, .8), wt, 48)
box((7, .6, .5), (0, 2.05, 4.28), wt); muro(tex('yellow_plaster', 2.2, '2k', tint='#ffe2a8'), 12, 4.6, 3.6, 0, .8, .3, [(0, 1.25, 1.5, 2.5)])
for s in (-1, 1): e = persiana(.75, 2.5, (s * .375, 3.55, 2.05), paint('pj', '#1f6f5f', .5, .4, 1, .12, '#7a5a3a'))
[box((.16, .12, 2.7), (s * .84, 3.56, 2.1), wt) for s in (-1, 1)]; box((1.9, .14, .18), (0, 3.55, 3.4), wt)
for x in (-1.75, 1.75): model('potted_plant_04', (x, 1.75, .8), 0, 2.2)
palma((-5.2, 6, 0), 7, 1, 3, 3)
leo((1.0, .21, .2), .115, 24, (.35, .7))
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .85); sun(38, -44, 4.8, .6, (1, .85, .64))
camera((.22, -2.7, 1.0), (.02, 1.0, .78), 37, 6, (.1, .3, .5)); EXP = .5
