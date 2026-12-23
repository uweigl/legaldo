from x_b import *
# washing day in a back yard: the school uniform on the line and, pinned beside it, the receipts of the year
Z = 1.62; tube([(-4, .02, Z + .06), (-1.2, .0, Z + .005), (0, 0, Z), (1.3, 0, Z + .006), (4, .02, Z + .07)], .0028, plain('cordel', '#d9d4c4', .8))
az = tex('rough_linen', .22, '1k', tint='#a9c8ff'); kh = tex('rough_linen', .2, '1k', tint='#fff1b0') if False else tex('hessian_380', .1, '1k', tint='#f0d49a')
S = [(-.2, -.56), (.2, -.56), (.205, -.24), (.215, -.2), (.31, -.27), (.37, -.18), (.2, -.03), (.075, .005), (-.075, .005), (-.2, -.03), (-.37, -.18), (-.31, -.27), (-.215, -.2), (-.205, -.24)]
with grp((-.52, 0, Z), 5):
    prenda(S, az, seed=2); bl = az
    for s in (-1, 1): m = mesh('cuello', [(0, -.02, -.055), (s * .068, -.02, .012), (s * .098, -.018, -.045), (s * .036, -.024, -.1)], [(0, 1, 2, 3)], az); q = m.modifiers.new('s', 'SOLIDIFY'); q.thickness = .004; q = m.modifiers.new('b', 'BEVEL'); q.width = .003
    for k in range(5): lathe([(0, 0), (.0062, 0), (.006, .002), (0, .0026)], (.002, -.021, -.12 - k * .085), plain('boton', '#f7f4ea', .3), 20, (math.pi / 2, 0, 0))
    box((.085, .003, .1), (.1, -.0205, -.21), az, bev=.001); [pinza((x, 0, .012)) for x in (-.13, .13)]
P1 = [(-.17, .0), (.17, .0), (.185, -.2), (.2, -.78), (.045, -.78), (.0, -.2), (-.0, -.2)]
with grp((.92, 0, Z), -4):
    prenda([(-.17, -.0), (.0, -.0), (.0, -.24), (-.035, -.74), (-.2, -.74)], kh, seed=4); prenda([(.0, -.0), (.17, -.0), (.2, -.74), (.035, -.74), (0, -.24)], kh, seed=7); box((.345, .024, .034), (0, 0, -.012), kh, bev=.006); [pinza((x, 0, .014)) for x in (-.13, .13)]
r = random.Random(2)
for i, (x, t, c) in enumerate(((.02, 'MATRÍCULA', '#fbf7ea'), (.25, 'LIBROS', '#f6ecc8'), (.48, 'COLEGIO', '#fbf7ea'))):
    p = words(900, 1220, [('FACTURA', .11, 'sans', .085, '#8a2a22'), (t, .24, 'serifb', .075), ('~', .4, 'x', .022, '#5b6470', .5, 9), ('~', .87, 'x', .014, '#5b6470', .3, 1)], c); sheet(p, .185, .25, (x, -.006, Z - .125), (90 + r.uniform(-4, 6), r.uniform(-3, 3), r.uniform(-14, 10)), .05); pinza((x, 0, .01 + Z), r.uniform(-6, 6))
# bench with the backpack below, Leo on it
wd = tex('green_rough_planks', .9, '2k', tint='#f4fff0')
with grp((.36, .16, 0), -3): box((1.5, .34, .045), (0, 0, .74), wd, bev=.006); [box((.07, .3, .74), (s * .6, 0, .37), wd, bev=.006) for s in (-1, 1)]
mo = tex('rough_linen', .12, '1k', tint='#f0584a')
with grp((.72, .16, .765), -12): ropa(.27, .15, .33, (0, 0, 0), mo, 0, 4, 1); ropa(.21, .07, .15, (0, -.09, .02), mo, 0, 7, 1); tube([(-.09, -.128, .165), (.09, -.128, .165)], .003, laton(), smooth_=False); tube([(-.05, 0, .32), (0, 0, .38), (.05, 0, .32)], .008, plain('asa2', '#7a2018', .8))
leo((.13, .12, .765), .125, 24, (-.1, .75))
casita((-2.0, 8.2, 0), 14, wall='#e58f7a', roof='#cfd3d3', door='#2f7f78'); platano((2.6, 4.4, 0), 1.1, 4); platano((3.6, 5.6, 0), 1.2, 7); platano((-3.4, 4.2, 0), 1.0, 2); palma((3.4, 15, 0), 8.5, 1, 3, 3)
ground(tex('leafy_grass', 1.6, '2k', tint='#a9c95c'), (90, 60), 26, .05); cesped((-3, 3, 1.4, 6), (), 60, .1)
hd('kloofendal_48d_partly_cloudy_puresky', .45, .55); sun(32, 40, 4.6, .6, (1, .86, .66))
camera((-.22, -2.4, 1.42), (.11, .1, 1.25), 39, 3.2, (.1, 0, 1.4)); EXP = .25
