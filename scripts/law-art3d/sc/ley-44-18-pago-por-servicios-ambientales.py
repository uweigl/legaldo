from x_b import *
# a spring in the cloud forest of the Cordillera: water, moss, tree ferns; Leo on a stone
hd('mossy_forest', .3, 1.0, '4k')
rk = lambda n, l, r, s, t=(0, 0): pick('rock_moss_set_02' if int(n) > 6 else 'rock_moss_set_01', 'rock' + n, l, r, s, t, '2k')
wt = NT('rio'); vv = wt.map((1.6, .5, 1)); wt.set(Base_Color=srgb('#3c5a4a'), Roughness=.03, Transmission_Weight=.75, IOR=1.33, Specular_IOR_Level=.7); wt.bump(wt.noise(vv, 5.5, 8, .6, .8), .5, .03); 
ground(tex('ganges_river_pebbles', .9, '2k', tint='#a8a890', wet=.6), (12, 14), 4, .06); ground(wt.mat, (12, 14), 4, 0).location.z = .1
rk('08', (.42, .1, -.05), 20, .62); rk('07', (-.95, .75, -.05), 100, .7); rk('10', (1.25, .8, -.1), 200, .7); rk('13', (-1.5, 1.9, -.1), 40, .9); rk('12', (.2, 1.75, -.08), 160, .75); rk('09', (-.55, -.45, -.08), 60, .4); rk('11', (1.6, 2.4, -.1), 10, 1.0); rk('02', (-.2, 3.8, -.2), 80, .8); rk('08', (-1.35, -.1, -.1), 240, .5)
F = [('a', (.95, .15, .22), 1.0), ('b', (-1.3, 1.25, .3), .95), ('c', (1.2, 1.2, .35), 1.0), ('b', (-.95, 2.3, .4), 1.1), ('d', (-1.25, .2, .15), .9), ('c', (.5, 2.6, .3), 1.1), ('a', (-.05, 1.95, .33), .8)]
for i, (k, l, s) in enumerate(F): tinte(pick('fern_02', 'fern_02_' + k, l, i * 77, s, res='2k'), '#d8ff9c')
for i, (k, l, s) in enumerate((('a', (1.35, .35, .3), .8), ('b', (-1.5, .7, .3), .9), ('c', (.95, 1.75, .3), 1))): pick('calathea_orbifolia_01', '01_' + k, l, i * 120, s)
for i in range(3): platano((-2.6 + i * 2.5, 4.6 + .6 * i, 0), .95, i + 3)
leo((.4, .02, .235), .092, -10, (-.4, -.15))
with grp((-.36, 1.02, .16), 10):
    poste((0, .05, 0), .62, .03, seed=4)
    sign(('BOSQUE', 'PROTEGIDO'), .46, .24, (0, 0, .46), 0, '#e9dcb6', '#23512f', size_=.5, wood_='#6b4a2a')
sun(48, -150, 3.2, 1.2, (1, .92, .72)); o = area((-1.4, 2.4, 3.2), (.2, .2, .2), .8, 60, (1, .93, .74)); area((.2, -2, 1.8), (.3, .1, .3), 1.2, 9, (.85, 1, .85))
camera((-.25, -1.85, .72), (.1, .35, .34), 42, 2.8, (.35, 0, .4)); EXP = 1.0
