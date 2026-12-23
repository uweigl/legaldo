from x_e import *
# savings that grow: jar of coins, three pots each taller than the last, on the sunny sill of a plank house
sl = paint('alf', '#f4eedd', .5, .5, 1.6, .2, '#a18f70'); box((2.6, .34, .045), (0, .02, -.0225), sl, bev=.008); pl = paint('pmv', '#e58b6d', .62, .5, .9, .2, '#cdbb92')
tablas_pared(-2, 2, .22, -.9, 1.6, pl, ((-.62, .66, -.02, 1.3),)); [box((.1, .09, 1.36), (x, .2, .66), sl) for x in (-.66, .7)]; sh = paint('smv', '#2f7f7c', .5, .45, 1.5, .15, '#c9bb98'); persiana(.58, 1.26, (-.93, .13, .65), sh, R_(14)); persiana(.58, 1.26, (.98, .13, .65), sh, R_(-16))
def frasco(x, y):
    g = vidrio('frv', '#f3faf6'); lathe([(0, 0), (.042, 0), (.047, .005), (.048, .1), (.042, .115), (.037, .12), (.037, .135), (.0345, .135), (.0345, .119), (.04, .113), (.0455, .1), (.0445, .007), (.04, .004), (0, .004)], (x, y, 0), g, 64); q = random.Random(2)
    for i in range(120): a = q.uniform(0, 6.28); d = .03 * q.random() ** .5; moneda((x + d * math.cos(a), y + d * math.sin(a), .006 + .074 * i / 120), (q.uniform(-28, 28), q.uniform(-28, 28), 0), .0125, q.choice(('#c9a24a', '#c9a24a', '#b9bcc0')))
    im = words(700, 420, [('Ahorros', .5, 'serifi', .42)], '#f1e7cd', '#5a3a12', '#b5533c'); im_ = picmat(im); malla(lambda a, b: (x + .0486 * math.sin((a - .5) * 1.3), y - .0486 * math.cos((a - .5) * 1.3), .035 + b * .04), 24, 2, im_)
frasco(-.33, -.03)
def brote(x, h, n, seed):
    """a clay pot with a young plant: stem and paired heart leaves"""
    r = random.Random(seed); po = tex('planter' if False else 'red_sandstone_wall' if False else 'clay_floor_001', .4, '1k', tint='#e08a5c'); R = .042 + .012 * n / 8; H_ = R * 1.75
    lathe([(0, 0), (R * .68, 0), (R * .92, H_ * .76), (R * 1.08, H_ * .77), (R * 1.1, H_), (R * .96, H_), (R * .9, H_ * .86), (0, H_ * .86)], (x, 0, 0), po, 48); lathe([(0, H_ * .9), (R * .9, H_ * .87)], (x, 0, 0), tex('farm_soil', .2, '1k'), 32); st = plain('tallo', '#6f9a3c', .5); tubo([(x, 0, H_ * .85), (x + .006, 0, H_ + h * .5), (x - .004, 0, H_ + h)], .0028, st, 6); lm = leafmat('hojac', '#2f7a26', '#8cc04a', .4)
    for i in range(n):
        z = H_ + h * (i + 1) / n; a = i * 2.4; L = (.05 + .05 * (1 - i / n)) * (.75 + h); lf = malla(lambda u, v: (L * (.18 + u), L * .36 * (v - .5) * 2 * math.sin(math.pi * min(1, u * .93 + .07) ** .75) , L * (.42 * u - .62 * u * u) + .12 * L * abs(v - .5)), 12, 6, lm); lf.location = (x, 0, z); lf.rotation_euler = (0, 0, a); tubo([(x, 0, z), (x + L * .2 * math.cos(a), L * .2 * math.sin(a), z + L * .05)], .0014, st, 5)
brote(-.16, .045, 3, 1); brote(-.0, .11, 6, 2); brote(.17, .2, 10, 3)
monedas(-.075, -.085, 0, 4, 1); monedas(-.035, -.095, 0, 9, 2); monedas(.005, -.09, 0, 15, 3); monedas(.046, -.095, 0, 22, 4); moneda((-.13, -.1, 0)); 
leo((.345, .0, 0), .086, -32, (-.55, .0))
ground(tex('leafy_grass', 1.8, '2k', tint='#a9c96a'), (60, 50), 27, .06).location.z = -1.0; W = plain('int', '#2a211a', .9)
platano((-1.6, 6.5, -1), 1.35, 3); platano((.2, 7.4, -1), 1.45, 6); platano((1.7, 6.2, -1), 1.2, 9); palma((-2.6, 15, -1), 8, 1, 4); palma((2.9, 17, -1), 9.5, 1, 7); arbol((.5, 13, -1), 4.8, 2.6, 5, FLAMBOYAN, .8); mountains(400, 160, 3, far=.45)
sky('kloofendal_48d_partly_cloudy_puresky', .6, 200); sun(27, -44, 5.4, .6, (1, .85, .63)); area((-.9, -1.3, .9), (0, 0, .1), .8, 7, (1, .95, .88))
camera((-.12, -1.0, .27), (.015, .02, .15), 39, 3.2, (0, -.04, .1)); EXP = -.05
