from x_d import *
# the counter of a neighbourhood shop: a blender brought back with its receipt and its guarantee
box((2, .75, .045), (0, .1, -.022), tex('wood_table_worn' if 0 else 'worn_planks' if 0 else 'old_wooden_floor_02', 1.0, '2k', tint='#ffd9a8'), bev=.01); box((2, .03, .8), (0, -.26, -.44), tex('distressed_painted_planks', 1.4, '2k', tint='#f2c14e'), bev=0)
C.estante(-2, 2, 1.55, (-.42, -.03, .36, .75), 11, mat=tex('distressed_painted_planks', 1.6, '2k', tint='#bfe3da'))
# the blender
cr = plain('cromo', '#d8dadd', .15, 1); rj = plain('base-l', '#c22f2a', .22, Coat_Weight=1); vg = vidrio('vaso', '#f2fbfa', .02, True, .22); ng = plain('negro-p', '#17181a', .4)
def licuadora():
    lathe([(0, 0), (.085, 0), (.09, .006), (.088, .03), (.075, .09), (.06, .125), (.052, .135), (0, .135)], (0, 0, 0), rj, 72); lathe([(.0885, .012), (.092, .016), (.0885, .02)], (0, 0, 0), cr, 72); lathe([(.055, .133), (.058, .14), (.058, .155), (.05, .165), (0, .165)], (0, 0, 0), ng, 64)
    for i in range(3): lathe([(0, 0), (.009, 0), (.009, .006), (0, .007)], (-.027 + .027 * i, -.079, .05), cr if i else plain('bot-l', '#f0e6d0', .4), 24, (math.radians(72), 0, 0))
    lathe([(.044, .165), (.05, .2), (.066, .33), (.07, .385), (.067, .385), (.063, .33), (.047, .2), (.041, .17), (0, .168)], (0, 0, 0), vg, 72); lathe([(.071, .382), (.073, .39), (.071, .402), (.03, .406), (.03, .425), (0, .427)], (0, 0, 0), ng, 64)
    tubo([(.06, 0, .36), (.105, 0, .355), (.115, 0, .3), (.1, 0, .235), (.053, 0, .225)], .008, vg); [box((.022, .0008, .0025), (.0, -.0545 - .0165 * k / 4, .225 + .03 * k), plain('raya', '#c22f2a', .5), bev=0) for k in range(5)]
    for a in range(4): t = a * math.pi / 2 + .4; box((.026, .008, .0012), (.013 * math.cos(t), .013 * math.sin(t), .178), cr, (0, -.5, t), 0)
    tubo([(.0, .085, .02), (.03, .15, .006), (.12, .17, .005), (.2, .1, .005), (.22, .0, .005), (.17, -.05, .005)], .0035, ng); box((.03, .022, .018), (.16, -.06, .01), ng, (0, 0, .6), .004); [box((.014, .0015, .006), (.145 - .003 * q, -.07 + .008 * q, .01), cr, (0, 0, .6), 0) for q in (-1, 1)]
grp('lic', licuadora, (-.2, .06, 0), -14, 1.05)
# its open box and the tag
def cajon():
    ct = carton(); w, d, h = .26, .24, .3
    for q in (-1, 1): box((w, .005, h), (0, q * d / 2, h / 2), ct, bev=.001); box((.005, d, h), (q * w / 2, 0, h / 2), ct, bev=.001)
    a = box((w, .005, .12), (0, -d / 2 - .05, h + .025), ct, (math.radians(66), 0, 0), .001); box((w, .005, .12), (0, d / 2 + .05, h + .035), ct, (math.radians(-55), 0, 0), .001); box((.005, d, .11), (w / 2 + .045, 0, h + .03), ct, (0, math.radians(58), 0), .001); box((.005, d, .11), (-w / 2 - .045, 0, h + .03), ct, (0, math.radians(-50), 0), .001)
    sheet(words(1000, 900, [('LICUADORA', .3, 'sans', .15, '#c22f2a'), ('Garantía incluida', .55, 'serifi', .1, '#40342a')], '#c19a6a' if 0 else '#efe3c8', '#c22f2a', '#c22f2a'), .2, .17, (0, -d / 2 - .003, .14), (90, 0, 0), thick=.0003)
grp('cajon', cajon, (.4, .2, 0), -17)
etiqueta(['GARANTÍA'], (-.045, -.1, .0025), (0, 0, 13), .15, .062, '#f6d23c', '#5a1410', [(-.097, -.113, .004), (-.13, -.08, .02), (-.16, -.03, .09)], 'sans', .3)
sheet(words(620, 1100, [('FACTURA', .07, 'sans', .06), ('~', .16, 'x', .011, '#555', .5, 4), ('Licuadora', .34, 'sans', .042, None, .3), ('Con garantía', .41, 'sans', .042, None, .35), ('ITBIS', .52, 'sans', .04, None, .2), ('TOTAL', .6, 'sans', .058, None, .25), ('~', .72, 'x', .011, '#555', .5, 3), ('Conserve su factura', .9, 'serifi', .05)], '#fcfbf5', '#262626'), .115, .204, (.11, -.13, .002), (0, 0, -10), .045)
leo((.13, .22, 0), .11, -32, (-.4, -.1))
A.moneda((.3, -.17, .001)) ; A.moneda((.325, -.15, .001), col='#b9bcc0')
C.ventana((-.05, .0, .15), 28, 48, 5.2, dist=2.1, w=1.7, h=1.2, gap=.16, blade=.05); ojo('decor_shop', .5, .8); area((-1.3, -.9, 1.1), (-.2, 0, .2), .8, 10, (.95, .97, 1)); area((0, .7, 1.8), (0, 1.5, .1), 1.0, 55, (1, .9, .74))
camera((.1, -1.3, .46), (.05, .08, .2), 42, 3, (-.05, -.0, .18)); EXP = .3
