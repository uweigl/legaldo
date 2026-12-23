from x_c import *
fondo('sunny_rose_garden', .25, .75); sun(20, 60, 4.8, .6, (1, .78, .5))
def techo():
    zinc(7, 4.2, (0, 0, 0), (0, 0, 0), tint='#ffffff')
    for i, (x, y) in enumerate(((.62, .5), (1.68, .5), (2.74, .5), (.62, 2.2) , (1.68, 2.2))): pass
    for i in range(4): panel((.1 + i * 1.06, .3, .1)); [box((.04, .04, .1), (.1 + i * 1.06 + s * .4, .3 + q * .6, .05), col('alu', '#b9bdbf', .3, 1)) for s in (-1, 1) for q in (-1, 1)]
    for k in range(30):
        for y in (-1.9, -.7, .6, 1.9): lathe([(.008, 0), (.008, .004), (.004, .009), (0, .01)], (-3.4 + k * .228, y, .012), col('clavo', '#8a8a88', .4, .8), 10)
g = grp(techo, (0, .6, 0), 0, 1, (17, 0))
box((7.2, .03, .22), (0, -1.44, -.63), paint('alero', '#7cc3bd', .5, .4, 1, .12, '#cbbd9f'))
z = lambda y: (y - .6) * math.tan(rad(17)) + .02
def le():
    leo((0, 0, 0), .15, 38, (.4, .0))
grp(le, (-.78, -.05, z(-.05) + .0), 0); 
debajo(4, palma, (-3.6, 12, 0), 8.5, 1, 3); debajo(4, palma, (3.4, 16, 0), 10, 1, 5); debajo(4, palma, (6, 13, 0), 7.5, 1, 8); debajo(4, flamboyan, (-7, 15, 0), 5.5, 8, 2)
def cas(): casita((0, 0, 0), 0, 6, 4.5, 2.7, '#e7a08a', gallery=1.6, roof='#e8d0b8')
debajo(4, grp, cas, (2.2, 19, 0), 24); debajo(4, ground, tex('leafy_grass', 1.6, '1k', tint='#b9cf78'), (70, 40), 28)
camera((-.15, -2.75, .74), (.2, .5, .42), 37, 5, (-.6, -.05, .1)); EXP = .05
