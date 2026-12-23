from x_d import *
# the laboratory of evidence: a sealed bag, a sealed box, the microscope by the window
y = 1.1; pl = tex('painted_plaster_wall', 2.2, '2k', tint='#d9ece4')
B.pared('#e3efe6', y=y, hole=(.35, .72, 1.5, 1.0), shut='#2f7f86', open_=(165, 165))
box((2.2, .8, .04), (0, .1, -.02), tex('terrazzo' if 0 else 'marble_tiles' if 0 else 'grey_plaster_02', 1.2, '2k', tint='#eef1ee', rough=.3), bev=.006)
m = model('industrial_microscope', (.36, .1, 0), -32, 1); print('MIC', size(m))
# sealed evidence bag: clear pouch with a red seal
pz = vidrio('bolsa', '#f3f8fa', .12, True, .3); rj = plain('precinto', '#c8202a', .3, Coat_Weight=.5)
def bolsa():
    cojin(.2, .27, .03, pz, (0, 0, 0), 0, .16, .004, 14, 4); cojin(.13, .15, .02, plain('polvo', '#f2f0ea', .9), (0, -.02, .005), 5, .5, .004, 16, 7)
    p = words(1200, 420, [('EVIDENCIA', .5, 'sans', .5, '#ffffff')], '#c8202a'); sheet(p, .2, .05, (0, .095, .031), (0, 0, 0), .004, .0008); sheet(words(900, 420, [('Sellada', .25, 'serifi', .2), ('~', .55, 'x', .05, '#777', .5, 3)], '#fbfaf4'), .1, .045, (0, -.085, .0315), (0, 0, 2), .002)
grp('bolsa', bolsa, (.03, -.1, .0), 14, 1.05)
# box closed with tape
def caja():
    ct = carton(); box((.32, .24, .2), (0, 0, .1), ct, bev=.004); p = words(2400, 200, [('EVIDENCIA   ·   EVIDENCIA', .5, 'sans', .62, '#ffffff')], '#c8202a'); sheet(p, .322, .045, (0, 0, .2008), thick=.0003); sheet(p, .322, .045, (0, -.1206, .15), (90, 0, 0), thick=.0003) if 0 else None
    box((.05, .0008, .2), (.09, -.1204, .1), rj, bev=0); box((.05, .24, .0008), (.09, 0, .2012), rj, bev=0); sheet(words(1000, 620, [('EVIDENCIA', .24, 'sans', .2, '#c8202a'), ('Cadena de custodia', .5, 'serifi', .12), ('~', .7, 'x', .03, '#777', .5, 3)], '#fbfaf4', '#22303c', '#c8202a'), .15, .093, (-.055, -.1206, .1), (90, 0, 0), thick=.0003)
grp('caja', caja, (-.36, .16, 0), 13, 1.0)
# flasks and a rack of tubes
v = vidrio('lab', '#f0fafa', .02, True, .2); aq = plain('liq', '#3fa6c9', .1, Coat_Weight=1)
def matraz(): lathe([(0, .002), (.042, 0), (.045, .006), (.017, .08), (.016, .115), (.019, .12)], (0, 0, 0), v, 48); lathe([(0, .004), (.041, .004), (.028, .042), (0, .042)], (0, 0, 0), aq, 48)
grp('mz', matraz, (.55, -.1, 0), 0, 1.1)
def gradilla():
    w = tex('oak_veneer_02', .4, '1k'); [box((.2, .05, .008), (0, 0, z), w, bev=.001) for z in (.004, .05)]; [box((.008, .05, .06), (s * .096, 0, .03), w, bev=.001) for s in (-1, 1)]
    for i, c in enumerate(('#e2a03a', '#3fa6c9', '#cf4a5a', '#7fb86a', '#e2a03a')): lathe([(0, .008), (.006, .012), (.0075, .02), (.0075, .11), (.0085, .112)], (-.072 + .036 * i, 0, 0), v, 24); lathe([(0, .01), (.0065, .018), (.0065, .06), (0, .06)], (-.072 + .036 * i, 0, 0), plain('lq' + c, c, .1, Coat_Weight=1), 24)
grp('gr', gradilla, (.02, .28, 0), -6, 1.1)
leo((.17, .2, 0), .112, 44, (.3, .0)) if 0 else leo((.66, .2, 0), .112, -50, (-.4, -.1))
platano((.1, 5, -1.6), 1.1, 3); platano((1.6, 6, -1.6), 1.25, 8); palma((-1.0, 11, -1.6), 6.5, 1, 4)
ojo('kloofendal_48d_partly_cloudy_puresky', .4, 1.0, 1.2); sun(35, -150, 0, 1); area((-1.0, -1.3, 1.4), (0, .1, .1), 1.1, 24, (1, .98, .95)); area((.4, .95, 1.0), (.1, 0, .05), .9, 14, (.95, .98, 1))
camera((.1, -1.42, .52), (.12, .1, .18), 41, 3.2, (.0, -.05, .08)); EXP = .1
