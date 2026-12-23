from x_e import *
# the municipal planner's table: the street plan under a card model of the block, rulers and coloured pencils
tablones(tex('oak_veneer_01', 1.0, '2k', tint='#f0dcc0'), 2.2, 1.1, 2, y=.12, gap=.001)
W_, H_ = 2200, 1500; im = Image.new('RGB', (W_, H_), '#eef0ea'); d = ImageDraw.Draw(im); r = random.Random(12)
xs = [80, 420, 760, 1120, 1460, 1790, 2120]; ys = [90, 390, 690, 1000, 1280]; C = ['#f2dca6', '#e9b9a0', '#cfe0b8', '#f2dca6', '#c8d6e6', '#f2dca6', '#e6cfe0']
for i in range(6):
    for j in range(4):
        a, b, c, e = xs[i] + 26, ys[j] + 22, xs[i + 1] - 26, ys[j + 1] - 22; g = (i, j) == (2, 1); d.rectangle((a, b, c, e), fill='#9fc585' if g else r.choice(C), outline='#4a4a48', width=4)
        if g: [d.ellipse((x - 18, y - 18, x + 18, y + 18), fill='#6fa05a', outline='#3f6a34', width=3) for x in range(a + 40, c - 20, 62) for y in range(b + 40, e - 20, 62)]
        else:
            n = r.randint(3, 5); [d.line((a + (c - a) * k / n, b, a + (c - a) * k / n, e), fill='#4a4a48', width=2) for k in range(1, n)]; d.line((a, (b + e) / 2, c, (b + e) / 2), fill='#4a4a48', width=2)
for i, t in enumerate(('Calle Duarte', 'Calle Mella', 'Calle Sánchez')): d.text((590 + 700 * (i % 3), ys[1 + i]), t, font=tipo('sans', 34), fill='#3a3a38', anchor='mm')
d.rectangle((60, 1320, 2140, 1470), outline='#2a2a28', width=5); d.text((110, 1395), 'PLAN DE USO DE SUELO', font=tipo('sansb', 78), fill='#1d3557', anchor='lm')
P = guarda(im); S = .86; sheet(P, S, S * H_ / W_, (.0, .0, .0015), (0, 0, -4), .004)
g_ = lambda px, py: Vector(((px / W_ - .5) * S, (.5 - py / H_) * S * H_ / W_, 0)) ; ca, sa = math.cos(R_(-4)), math.sin(R_(-4)); card = plain('cartulina', '#f1ede2', .9); tj = plain('tejita', '#c4694a', .8)
def casa(px, py, w, dd, h, tec=0):
    p = g_(px, py); x, y = p.x * ca - p.y * sa, p.x * sa + p.y * ca
    def f():
        box((w, dd, h), (0, 0, h / 2), card, bev=.0004)
        if tec: mesh('t', [(-w / 2 - .002, -dd / 2 - .002, h), (w / 2 + .002, -dd / 2 - .002, h), (w / 2 + .002, dd / 2 + .002, h), (-w / 2 - .002, dd / 2 + .002, h), (-w / 2, 0, h + .013), (w / 2, 0, h + .013)], [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)], tj)
        for k in range(max(1, int(w / .012))): box((.005, .0006, .007), (-w / 2 + (k + .5) * w / max(1, int(w / .012)), -dd / 2 - .0002, h * .5), plain('ven', '#59646a', .4), bev=0)
    grupo(f, (x, y, .002), -4 + r.uniform(-2, 2))
for i in range(6):
    for j in range(3):
        if (i, j) in ((2, 1), (2, 2), (1, 2), (3, 2)): continue
        for k in range(r.randint(2, 4)): casa(xs[i] + 80 + r.uniform(0, 190), ys[j] + (80 if k % 2 else 215), r.uniform(.026, .05), r.uniform(.024, .034), r.choice((.016, .018, .03, .045)), r.random() < .55)
vd = plain('esponja', '#5d8a3f', .95); [(ball(r.uniform(.008, .012), (p.x * ca - p.y * sa, p.x * sa + p.y * ca, .02), vd, sub=2), lathe([(.0012, 0), (.0012, .015)], (p.x * ca - p.y * sa, p.x * sa + p.y * ca, .001), plain('palito', '#6a4a2a', .8), 6)) for p in (g_(810 + r.uniform(0, 260), 440 + r.uniform(0, 200)) for _ in range(9))]
lapiz((.17, -.17, .002), 24, '#c4452e'); lapiz((.21, -.21, .002), 38, '#2f6fa0'); lapiz((-.09, -.2, .002), -12); box((.31, .032, .002), (-.17, -.145, .0035), plain('regla', '#d8b45a', .3, .1), (0, 0, R_(9)), .0006)
model('desk_lamp_arm_01', (.44, .42, .08), 40, .8); leo((-.25, .37, 0), .092, 22, (.25, -.6)); model('standing_picture_frame_01', (.6, .35, 0), 20, 1) if False else mango((-.52, .12, .04), (0, 0, 40), 1, 1)
def g(): cuarto('#4f8f96', 'worn_tile_floor', 5.4, 4.6, 3, ((-1.15, 1.6), (.35, 1.6)), '#f0ead9', 14); model('wooden_bookshelf_worn', (1.7, 2.0, 0), 0, .95)
debajo(.78, g)
sky('kloofendal_48d_partly_cloudy_puresky', .9, 30); area((-1.35, .75, 1.05), (0, 0, 0), .22, 34, (1, .87, .66)); area((1.1, -1.2, 1.3), (0, .1, .05), 1.1, 7, (.92, .95, 1)); area((-.25, .2, .45), (-.1, .05, 0), .06, 1.6, (1, .8, .55))
camera((.42, -.92, .62), (-.03, .09, .065), 36, 4, (.0, .05, .04)); EXP = -.4
