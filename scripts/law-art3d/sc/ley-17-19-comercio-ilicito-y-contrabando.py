from x_b import *
# a colmado counter in the morning: one crooked bottle set apart, the invoices beside it
mesa('wood_planks', 2.4, .7, .9, '#e0b98c')
R = random.Random(4); RON = lambda: [('RON', .3, 'serifb', .34), ('AÑEJO', .68, 'serifb', .2)]
botella((-.08, -.05, 0), '#6b340e', .285, .038, words(1200, 620, [('RON', .33, 'serifi', .3, '#7b3a30', .47), ('AÑEJQ', .7, 'serifi', .2, '#8d5a4c', .54)], '#e3d9c2', '#6b1f16', None, 26, 3), tapa=13, cap='#7d7d78', rot=8)
W = plain('cajeta', '#ded9cc', .6)
for i, (x, y, r, z) in enumerate(((-.2, -.13, 24, 0), (-.215, -.115, 40, .023), (-.13, -.17, -16, 0))): box((.056, .088, .0225), (x, y, z + .0115), W, (0, 0, math.radians(r)), .0015)
carpeta('FACTURAS', (.3, -.07, 0), -13, '#2d5b86', n=9)
papel([('FACTURA', .1, 'serifb', .06), ('~', .24, 'x', .013, '#5b6470', .5, 18)], (.16, -.16, .003), 7, w=.14, h=.2, curl=.02); pick('stationery_supplies', 'pen_blue', (.185, -.2, .005), 40)
leo((.1, .17, 0), .072, -40, (-.45, -.05))
# shelves behind
pared('#7fb3a4', 1.5, (-3, 3), t='painted_plaster_wall'); sh = tex('brown_planks_09', 1, '2k', tint='#c9a27a')
for z in (-.32, .1, .54, .94):
    box((4.2, .34, .03), (0, 1.32, z), sh)
    x = -1.9
    while x < 1.95:
        k = R.choice('blbcsb'); w = .085
        if k == 'b':
            c = R.choice(('#5a2c0c', '#1d4a24', '#8a5a1c', '#caa25a')); n = R.randint(3, 5)
            for q in range(n): botella((x + q * .083, 1.24 + R.uniform(-.02, .02), z + .015), c, R.uniform(.26, .29), .036, None if c == '#caa25a' else words(300, 160, [('~', .3, 'x', .07, '#7a2a1a', .5, 2)], R.choice(('#efe4c8', '#d8b24a', '#c8452f')), '#333'), cap=R.choice(('#b8912f', '#a02a22', '#222222')))
            w = n * .083
        elif k == 'l':
            c = R.choice(('#c43a2a', '#2c6e9e', '#d9a21f', '#3b7d46')); n = R.randint(2, 4)
            for q in range(n):
                for zz in range(2): lathe([(0, 0), (.036, 0), (.037, .003), (.036, .006), (.036, .099), (.037, .102), (.035, .105), (0, .103)], (x + q * .08, 1.24, z + .015 + zz * .106), plain('lata' + c, c, .35, .3), 32); lathe([(.0365, .035), (.0365, .075)], (x + q * .08, 1.24, z + .015 + zz * .106), plain('banda', '#efe6d0', .5), 32)
            w = n * .08
        elif k == 'c':
            c = R.choice(('#e8d9a8', '#cf5a3a', '#4b86a8')); 
            for q in range(3): box((.09, .13, .21 + .02 * (q % 2)), (x + q * .095, 1.25, z + .13), paint('cj' + c, c, .6, .1, 4, .05), (0, 0, R.uniform(-.06, .06)), .004)
            w = .29
        else:
            for q in range(2): o = ball(1, (x + .1 + q * .17, 1.26, z + .1), tex('hessian_230', .3, '1k', tint='#efe2c4'), (.085, .1, .1), sub=3)
            w = .36
        x += w + R.uniform(.02, .1)
hd('courtyard', .5, .16); a = area((-1.9, -1.0, 1.5), (0, .4, .1), 1.1, 50, (1, .87, .68)); area((1.0, .3, 1.6), (0, 1.3, .3), .8, 22, (1, .8, .55))
sign('COLMADO', .62, .14, (.42, 1.13, .47), 0, '#f3ead2', '#a5281c', size_=.66)
for q in range(3): pick('bananas', 'bunch', (-.62 + q * .13, 1.0, .33 - .02 * q), q * 50, 1.25)
camera((-.12, -1.12, .36), (.03, .08, .17), 45, 3.5, (-.03, -.05, .14)); EXP = .65
