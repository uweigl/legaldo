from x_b import *
# the counter of a compraventa: the grandmother's chain on velvet, the receipt, the things on the shelves
box((2.4, .66, .05), (0, 0, -.025), tex('teak_veneer', .9, '2k', tint='#c9a07c'), bev=.008)
with grp((-.13, -.13, 0), 9, s_=1.35):
    vv = tex('velour_velvet', .2, '1k', tint='#8a1230', rough=.9); box((.3, .2, .02), (0, 0, .01), vv, bev=.009)
    or_ = plain('oro', '#e2b04a', .16, 1); P = [(.105 * math.cos(a) * (1 + .12 * math.cos(3 * a)), .068 * math.sin(a) - .004 + .008 * math.cos(2 * a), .0225) for a in [math.radians(-90 + 360 * k / 40) for k in range(41)]]; cadena(P, .0088, .00078, or_)
    ball(.011, (0, -.088, .0235), or_, (1, 1.25, .35)); torus(.0042, .0009, (0, -.074, .024), or_); torus(.0085, .0012, (.13, -.062, .0215), or_); ball(.0032, (.13, -.0535, .0235), plain('rubi', '#c4122c', .05, 0, Coat_Weight=1), sub=3); torus(.0095, .0014, (-.118, .076, .0215), or_)
papel([('RECIBO DE EMPEÑO', .11, 'serifb', .085), ('Cadena de oro con dije', .27, 'serifi', .062), ('~', .4, 'x', .018, '#4d5560', .5, 6), ('~', .84, 'x', .012, '#4d5560', .3, 1)], (.2, -.14, .003), -10, .2, .15, '#f3dfa0', curl=.015)
pick('stationery_supplies', 'pen_blue', (.27, -.17, .005), 30); model('magnifying_glass_01', (-.36, -.02, .008), 100, .9, tilt=(-90, 0)) 
leo((.24, .1, 0), .07, -34, (-.3, -.45))
model('CashRegister_01', (.62, .26, 0), -28, .6)
pared('#c98f3e', 1.35, (-3, 3), t='painted_plaster_wall'); sh = tex('brown_planks_09', 1, '2k', tint='#d0a070')
for z in (-.02, .78): box((4, .42, .03), (0, 1.14, z), sh)
model('Television_01', (-.62, 1.14, -.005), 14, .72); model('mantel_clock_01', (-.05, 1.08, -.005), -8, 1.15); model('boombox', (.62, 1.14, -.005), -10, .72); model('Ukulele_01', (-.27, 1.18, -.005), 6, .8, tilt=(-8, 0)) 
model('vintage_radio_transceiver', (1.1, 1.14, -.005), -10, .8); model('Camera_01', (.27, 1.06, -.005), 20, 1.3); model('cassette_player', (-1.05, 1.1, -.005), 20, 1.2)
sign('COMPRAVENTA', 1.0, .2, (.0, 1.32, .52), 0, '#8f1d24', '#f6d98a', 'serifb', '#f6d98a', .62)
for x in (-.9, .1, 1.1): punto((x, .75, 1.3), 13, (1, .74, .42), .06)
area((-1.2, -1.1, 1.3), (0, 0, .05), .7, 17, (1, .9, .76)); hd('courtyard', .5, .12)
camera((-.12, -1.14, .42), (.04, .1, .21), 38, 3.2, (-.02, -.06, .05)); EXP = 1.45
