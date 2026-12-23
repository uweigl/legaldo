from x_e import *
# the early-childhood room before the children come: small table, letter blocks, a bowl of fruit, cubbies with little bags, the yard outside
wd = tex('white_oak_veneer' if False else 'birch' if False else 'hinoki_planks', .9, '2k', tint='#ffeccb'); lathe([(0, -.028), (.56, -.028), (.575, -.02), (.578, -.012), (.572, -.002), (.56, 0), (0, 0)], (0, .12, 0), wd, 128)
def cubo(x, y, z, r, t, col, s=.062):
    def f():
        b = box((s, s, s), (0, 0, s / 2), wood('cub', '#c99a5e', '#dcb47c', '#ecca98', .5, 0, 6, .1), bev=.004)
        for rot, p in (((90, 0, 0), (0, -s / 2 - .0004, s / 2)), ((90, 0, 90), (s / 2 + .0004, 0, s / 2)), ((0, 0, 0), (0, 0, s + .0004))): sheet(words(400, 400, [(t, .5, 'sans', .72)], '#f2e3c4', col, col), s * .8, s * .8, p, rot, n=2, thick=.0003, rough=.6)
    return grupo(f, (x, y, z), r)
cubo(-.25, -.1, 0, 14, 'A', '#c8402e'); cubo(-.115, -.08, 0, -9, 'B', '#2a6fa8'); cubo(-.165, -.095, .062, 30, 'C', '#2f8a4a'); cubo(-.03, -.17, 0, -24, 'E', '#d18a1a')
def tazon(x, y, c):
    lathe([(0, .004), (.03, .004), (.032, 0), (.036, .003), (.06, .025), (.07, .05), (.072, .052), (.069, .052), (.057, .027), (.03, .009), (0, .008)], (x, y, 0), plain('taz' + c, c, .22, Coat_Weight=.4), 64)
tazon(.25, -.06, '#e9b33c'); [mango((.25 + a, -.06 + b, .045), (0, 0, c), .52, i) for i, (a, b, c) in enumerate(((-.022, .012, 20), (.022, .014, 130), (.0, -.022, 80)))]
tazon(.42, .16, '#3f8fa5'); lapiz((.12, -.2, 0), 28, '#c8402e'); lapiz((.15, -.23, 0), 10, '#2a6fa8'); lapiz((.09, -.24, 0), 44, '#2f8a4a')
leo((.09, .17, 0), .095, 26, (.5, -.5))
def g():
    box((8, 7, .1), (0, 2, -.05), tex('floor_tiles_06' if False else 'old_linoleum_flooring_01', 2, '2k'), bev=0); w = paint('mcai', '#5fb3ab', .7, .35, 1, .15, '#d8cda9'); wc = paint('mcai2', '#f0e4c6', .75, .35, 1, .15, '#c9b990')
    muro(wc, 8, 3, 3.2, holes=((-1.05, 1.25, 1.7, 1.15),)); box((8, .02, .98), (0, 3.19, .49), w, bev=0); fr = paint('mvent', '#d9822e', .5, .4, 2)
    for s in (-1, 1): box((.09, .16, 1.32), (-1.05 + s * .88, 3.16, 1.25), fr); box((1.85, .16, .09), (-1.05, 3.16, 1.25 + s * .6), fr)
    box((.05, .1, 1.15), (-1.05, 3.2, 1.25), fr); letrero([('SALA CAIPI', .52, .6, '#f7f1e2')], 1.15, .28, (1.05, 2.8, 1.12), 0, '#c8553d', frame='#f7f1e2')
    m = tex('hinoki_planks', .9, '2k', tint='#ffeccb'); C = ['#d8453a', '#e9b33c', '#3f8fa5', '#4f9a4a']
    for x in range(5): box((.025, .34, .95), (.55 + x * .42, 2.98, .475), m)
    for z in (.02, .5, .94): box((1.72, .34, .025), (1.39, 2.98, z), m)
    for i in range(4): mochila((.76 + i * .42, 2.9, .515), -6 + 4 * i, C[i], 1.0)
    for i in range(4): box((.3, .24, .17), (.76 + i * .42, 2.95, .12), plain('gav' + C[3 - i], C[3 - i], .5), bev=.015)
    for x, y, a in ((-1.0, .95, 215), (1.02, 1.0, 145)): model('painted_wooden_chair_01', (x, y, 0), a, .62)
    # yard
    ground(tex('leafy_grass', 2, '2k', tint='#a9c96a'), (60, 40), 24, .05); sl = plain('tobogán', '#e3b51f', .35, Coat_Weight=.4); malla(lambda a, b: (-2.2 + b * .5 - .25, 8 - 0, 0) if False else (-3.4 + 2.2 * a, 8 + (b - .5) * .55, 1.75 * (1 - a) ** 1.3 + .12 + .25 * (abs(b - .5) * 2) ** 4), 24, 12, sl, .02)
    for y in (7.75, 8.25): cyl(.03, 1.9, (-3.45, y, 0), plain('postr', '#c8402e', .4)); cyl(.03, 1.9, (-4.1, y, 0), plain('postr', '#c8402e', .4))
    palma((-4.4, 17, 0), 6.5, 1, 4); arbol((-.4, 13, 0), 4, 2.3, 3, FLAMBOYAN, .7); mountains(300, 110, 3, far=.4)
debajo(.52, g)
sky('kloofendal_48d_partly_cloudy_puresky', .8, 40); sun(33, -140, 4, .6, (1, .88, .7)); area((-1.4, 1.2, 1.3), (0, 0, 0), .5, 34, (1, .9, .74)); area((.9, -1.2, 1.4), (0, .6, .1), 1.2, 16, (1, .96, .9))
camera((.06, -1.06, .4), (-.03, .14, .165), 34, 3.6, (.0, .0, .08)); EXP = -.05
