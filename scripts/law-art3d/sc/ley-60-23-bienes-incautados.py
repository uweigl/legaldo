from x_a import *
import x_b as B, x_d as X
# the custody yard: a covered car and a boat behind the chained fence, the inventory on the crate, the keys with their tag
ground(tex('gravel_ground_01', 1.8, '2k', tint='#e8d3b4'), (60, 40), 18, .04)
model('covered_car', (-1.7, 5.6, 0), 62, 1); yola((1.9, 6.2, .42), 28, 4.2, 1.45, .62, ('#d8432f', '#f2ead6', '#1f8f96'), None, (0, 4))
wd = tex('weathered_planks', .8, '1k')
for a in (-.9, .9): box((1.5, .16, .42), (1.9 - a * math.sin(R_(28)), 6.2 + a * math.cos(R_(28)), .21), wd, (0, 0, R_(28)), .01)
B.pared if 0 else None
box((14, .16, 2.4), (0, 9.6, 1.2), tex('concrete_block_wall', 1.6, '2k', tint='#f3dcc0'), bev=.01)
sign(['BIENES EN CUSTODIA', 'INCABIDE'], 2.5, .75, (.2, 9.48, 1.75), 0, '#fbf6e8', '#1d3557', 'sans', '#1d3557', .56)
hi = plain('hierro60', '#6f7a78', .4, .7); al = plain('alam60', '#a9b0ae', .35, .9)
for x in (-1.62, -.33, -.24, 1.62): cyl(.028, 1.75, (x, 1.5, 0), hi)
for a, b in ((-1.62, -.33), (-.24, 1.62)):
    for z in (.1, 1.7): cyl(.02, b - a, (a, 1.5, z), hi, (0, 90, 0))
    n = int((b - a) / .1)
    for i in range(-16, n + 1):   # chain link: two families of slanted wires
        for s in (1, -1):
            x0 = a + i * .1 if s > 0 else b - i * .1; p = [(x0 + s * t * 1.6, .1 + t * 1.6) for t in (0, 1)]; t0 = max(0, (a - x0) / 1.6 * s if s > 0 else (x0 - b) / 1.6); t1 = min(1, ((b - x0) if s > 0 else (x0 - a)) / 1.6)
            if t1 > t0: tubo([(x0 + s * t0 * 1.6, 1.5, .1 + t0 * 1.6), (x0 + s * t1 * 1.6, 1.5, .1 + t1 * 1.6)], .0028, al, 5)
B.cadena([(-.36, 1.46, .98), (-.33, 1.44, .9), (-.285, 1.43, .87), (-.24, 1.44, .9), (-.21, 1.46, .98)], .05, .006, al); B.candado((-.285, 1.42, .76), 0, (0, 0), 2)
cajamadera((.32, .62, 0), -8, .95, .6, .5, (), '#e2c08c', False)
inv = words(1100, 1400, [('INVENTARIO', .09, 'sans', .07), ('Bienes incautados', .16, 'serifi', .045), ('~', .24, 'x', .011, '#4a4640', .5, 9), ('Conservar en el estado', .66, 'serifb', .04), ('en que se recibió', .71, 'serifb', .04), ('Ley 60-23', .88, 'sans', .06, '#b3151d')], '#fbf7ec')
box((.25, .335, .008), (.17, .5, .56), wood('tabl60', '#5a2c14', '#8a4e28', '#b0703c'), (R_(10), 0, R_(10)), .003); sheet(inv, .22, .29, (.17, .495, .567), (10, 0, 10), .004); box((.09, .025, .014), (.145, .645, .596), al, (R_(10), 0, R_(10)), .003)
llavero((.43, .4, .527), 40, 2, None, s=1.5); X.etiqueta(['EN CUSTODIA'], (.43, .335, .534), (10, 0, 14), .19, .075, '#f2c521', '#23180a', None, 'sans', .26)
leo((.6, .6, .522), .125, -24, (-.4, .05))
sky('kloofendal_48d_partly_cloudy_puresky', .42, 40); sun(30, -44, 5, .6, (1, .84, .6)); area((-1.2, -1.2, 1.8), (.3, .6, .6), 1.2, 22, (1, .96, .9))
palma((-5.4, 14, 0), 8.5, 1, 4, 2); palma((6.2, 16, 0), 9, 1, 9, -2); mountains(700, 200, 5)
camera((.05, -1.05, 1.12), (.12, 1.4, .8), 32, 5.6, (.35, .6, .6)); EXP = 0
