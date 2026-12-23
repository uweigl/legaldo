from x_b import *
# in a plank room in Hato Mayor: the steel box locked with its padlock, on a high shelf; the licence framed, the key apart
gr = plain('acerop', '#5d6b66', .42, .55); st = tex('green_metal_rust', .7, '2k', tint='#dfeee4', rough=.45); pl = tex('blue_painted_planks', 1.5, '2k', tint='#ffe9c8')
wl = paint('tab', '#e8b070', .6, .55, .8, .22, '#e6d3a8')
for i in range(20): box((7, .03, .158), (0, .42, -1.2 + i * .16), wl, (math.radians(-5), 0, 0), .004)
sh = tex('wood_table_large', 1.1, '2k', tint='#ffe2bc'); box((2.5, .46, .045), (0, .16, -.0225), sh, bev=.007)
for x in (-.85, .85): perfil([(-.2, -.045), (-.2, -.075), (.19, -.36), (.19, -.045)], .04, (x, .16, 0), sh, 90, .004)
with grp((-.12, .12, 0), -7):   # the lock box
    box((.54, .31, .2), (0, 0, .108), st, bev=.012); box((.555, .325, .07), (0, 0, .243), st, bev=.014); box((.5, .27, .008), (0, 0, .281), st, bev=.004); [box((.035, .035, .012), (s * .24, t * .13, .004), plain('goma', '#1a1614', .8)) for s in (-1, 1) for t in (-1, 1)]
    tube([(-.08, 0, .283), (-.075, 0, .315), (.075, 0, .315), (.08, 0, .283)], .0075, cromo()); [box((.055, .012, .05), (s * .2, -.165, .215), acero(), bev=.003) for s in (-1, 1)]
    box((.05, .007, .1), (0, -.1665, .2), acero(), bev=.002); tube([(-.011, -.17, .176), (-.011, -.187, .176), (.011, -.187, .176), (.011, -.17, .176)], .0035, acero()); candado((0, -.182, .098), 0, (0, 0), 1.4)
with grp((.47, .3, .0), -10, (-9, 0)):   # framed licence
    box((.27, .016, .35), (0, .01, .175), wood('marcof', '#3a1c0c', '#6a3a1c', '#96602f', .3), bev=.005); P = words(900, 1200, [('LICENCIA', .15, 'serifb', .1), ('~', .3, 'x', .02, '#4d5560', .5, 9), ('Vigente', .76, 'serifi', .075, '#1f6b3c'), ('~', .88, 'x', .012, '#4d5560', .3, 1)], '#fbf6e4', '#17395f', '#17395f'); sheet(P, .23, .307, (0, .001, .175), (90, 0, 0), rough=.3)
leo((-.62, .12, 0), .088, 34, (.55, .0)); 
ball(.005, (.2, .39, .47), laton()); tube([(.2, .375, .47), (.205, .37, .43), (.2, .372, .405)], .0014, plain('hilo', '#a8322a', .8)); 
with grp((.2, .378, .395), 0, (90, 0), 1.5): llave((0, 0, 0), 0, 1)
hd('courtyard', .5, .14); wp = paint('per', '#efe6d0')
for k in range(14): box((1.1, .015, .085), (-1.35, -1.25, .12 + k * .105), wp, (.6, 0, math.radians(50)), .002)
sun(31, -48, 5.6, .5, (1, .83, .6)); area((1.1, -1.5, 1.2), (0, .1, .1), 1.3, 24, (1, .93, .84))
camera((.1, -1.45, .3), (-.06, .1, .19), 37, 4, (-.12, -.06, .15)); EXP = .35
