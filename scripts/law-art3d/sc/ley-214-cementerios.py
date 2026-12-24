from x_b import *
# a quiet country cemetery in the morning: whitewashed graves, fresh flowers, royal palms; Leo stands still beside the wall
W = paint('cal', '#f7f3ea', .8, .12, 1, .15, '#d9d2c2'); B = paint('azul', '#8fbcd0', .7, .35, 1, .15, '#e8e4da')
ground(tex('leafy_grass', 1.6, '2k', tint='#a9c95c'), (80, 60), 28, .06); cesped((-3, 3, .3, 5), [], 90, .07)
def tumba(x, y, m, h=.42, c=.62):
    box((.95, 1.9, h), (x, y, h / 2), m, bev=.02); box((1.05, 2.0, .06), (x, y, h + .03), W, bev=.012); z = h + .06
    box((.42, .2, .1), (x, y + .75, z + .05), W, bev=.01); box((.075, .06, c), (x, y + .75, z + .1 + c / 2), W, bev=.008); box((c * .62, .06, .075), (x, y + .75, z + .1 + c * .68), W, bev=.008)
for x, y, m, h, c in ((-1.75, 3.6, B, .45, .7), (.1, 4.3, W, .4, .62), (1.9, 3.7, B, .5, .72), (-3.6, 6.4, W, .4, .6), (-1.2, 7.4, B, .42, .62), (1.2, 7.6, W, .45, .66), (3.6, 6.6, W, .4, .6)): tumba(x, y, m, h, c)
st = tex('coral_stone_wall', 1.4, '2k'); box((4, .42, .5), (0, .1, -.25 + .5), st, bev=.02) ; H = .5
box((4.05, .48, .05), (0, .1, H + .025), W, bev=.012); H = .55
sheet(words(1300, 700, [('CEMENTERIO', .3, 'serifb', .13), ('MUNICIPAL', .55, 'serifb', .13), ('Ley 214 de 1943', .8, 'serifi', .08)], '#efe8d6', '#3a3a34', '#8a8672'), .52, .28, (.36, -.03, H + .15), (80, 0, 0), n=2, thick=.012)
r = random.Random(3)
cy = lathe([(.0, 0), (.04, 0), (.055, .06), (.045, .12), (.052, .135)], (-.42, .06, H), plain('barro', '#a8532f', .7), 48)
for i in range(16):
    a = r.uniform(0, 6.28); q = r.uniform(.0, .075); x, y, z = -.42 + q * math.cos(a), .06 + q * math.sin(a), H + r.uniform(.21, .29); tube([(-.42 + .2 * q * math.cos(a), .06 + .2 * q * math.sin(a), H + .1), (x, y, z)], .0022, plain('tallo', '#3d6a2f', .6))
    c = ('#fbf7ee', '#fbf7ee', '#f0c23a')[i % 3]
    for k in range(7): b = k * .9; ball(.012, (x + .014 * math.cos(b), y + .014 * math.sin(b), z), plain('petalo' + c, c, .6), (1, 1, .5), sub=2)
    ball(.008, (x, y, z + .004), plain('centro', '#d99a2b', .6), sub=2)
leo((-.08, .08, H), .115, 10, (-.35, -.35))
for x, y, h, s in ((-15, 48, 4.6, 2), (-8.5, 54, 5.2, 5), (-4.5, 50, 4.4, 8), (5.5, 52, 5.0, 3), (12, 47, 4.4, 6), (15.5, 55, 5.4, 9)): palma((x, y, 0), h, 1, s, 2)
mountains(700, 220, 5, far=.5); hd('kloofendal_48d_partly_cloudy_puresky', .4, .7)
sun(30, -128, 4.0, .9, (1, .9, .74)); area((-1, -1.6, 1.7), (0, .1, .7), 1.4, 22, (1, .95, .88))
camera((0, -1.5, 1.0), (.02, .4, .72), 38, 5, (-.08, 0, .7)); EXP = .2
