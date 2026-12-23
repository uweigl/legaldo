from x_a import *
tabla(tex('wood_table', 1.0, '2k', rough=.3), 2.0, .85, y=.08, bev=.012)
pared_tablas('#6fb3b8', 6, 3, 1.0, -.76, [(.12, 1.32, 1.7, 1.15)]); ventana(.12, 1.32, 1.7, 1.15, 1.0, -.76, '#f3ecdc', (0, 0), 24, shut='#e9dcc0')
# the lights of the city on the hill, out of focus
r = random.Random(8)
for i in range(150): c = r.choice(('#ffb45c', '#ffd9a0', '#ff8a4a', '#9fc8ff', '#ffe9c8', '#ff5a4a')); ball(r.uniform(.03, .075), (r.uniform(-13, 15), r.uniform(18, 34), r.uniform(-3.4, 1.9)), brillo('lz' + c, c, 55), sub=2)

N = Image.new('RGB', (1600, 800)); d = ImageDraw.Draw(N); K = [(0, (10, 22, 52)), (300, (30, 48, 92)), (375, (120, 84, 110)), (400, (214, 126, 84)), (800, (214, 126, 84))]
for y in range(800):
    i = max(k for k in range(4) if K[k][0] <= y); t = (y - K[i][0]) / (K[i + 1][0] - K[i][0]); d.line((0, y, 1600, y), fill=tuple(int(a + (b - a) * t) for a, b in zip(K[i][1], K[i + 1][1])))
d.polygon([(0, 800)] + [(x, 372 + 16 * math.sin(x / 170) + 9 * math.sin(x / 61 + 1)) for x in range(0, 1601, 8)] + [(1600, 800)], fill=(9, 17, 30)); np_ = os.path.join(assets3d.PH, f'w{os.getpid()}-noche.png'); N.save(np_); sheet(np_, 90, 45, (0, 42, 0), (90, 0, 0), n=2, rough=1, glow=1.0); palma((-2.6, 7.5, -4.4), 6.0, 1, 3, 3)
def portatil():
    g = plain('lap', '#8d9299', .35, .85); bk = plain('teclas', '#15171b', .5); box((.33, .225, .016), (0, 0, .008), g, bev=.006)
    for a in range(5):
        for b in range(13): box((.0195, .0165, .003), (-.138 + b * .023, .072 - a * .0205, .017), bk, bev=.001)
    box((.1, .058, .0008), (0, -.072, .0162), plain('trackpad', '#7d828a', .3, .8), bev=0)
    W = Image.new('RGB', (1600, 1000), '#eef3f8'); d = ImageDraw.Draw(W); d.rectangle((0, 0, 1600, 110), fill='#1f5f9a'); d.text((800, 55), 'SU CUENTA', font=font('sans', 62), fill='#fff', anchor='mm'); d.rounded_rectangle((230, 180, 1370, 920), 30, fill='#ffffff', outline='#c0262c', width=10); d.polygon([(800, 215), (910, 400), (690, 400)], fill='#e0a020'); d.text((800, 350), '!', font=font('sans', 120), fill='#fff', anchor='mm'); d.text((800, 510), '¿Fue usted?', font=font('sans', 130), fill='#1d2a3a', anchor='mm'); d.text((800, 635), 'Alguien quiere entrar', font=font('sans', 72), fill='#46566a', anchor='mm'); d.rounded_rectangle((450, 725, 1150, 865), 60, fill='#c0262c'); d.text((800, 795), 'NO FUI YO', font=font('sans', 84), fill='#fff', anchor='mm'); p = os.path.join(assets3d.PH, f'w{os.getpid()}-lap.png'); W.save(p)
    def tapa(): box((.33, .008, .225), (0, .004, .1125), g, bev=.004); box((.322, .001, .214), (0, -.0004, .1125), plain('biseln', '#08090b', .15), bev=0); sheet(p, .308, .193, (0, -.0012, .114), (90, 0, 0), n=2, rough=.12, glow=1.6)
    e = grupo(tapa, (0, .112, .014)); e.rotation_euler = (R_(-17), 0, 0)
grupo(portatil, (-.2, .1, 0), 12)
M = Image.new('RGB', (700, 1530), '#0f2b33'); d = ImageDraw.Draw(M); d.rectangle((0, 0, 700, 170), fill='#14404a'); d.text((350, 100), 'Mensaje', font=font('sans', 62), fill='#fff', anchor='mm'); d.rounded_rectangle((45, 240, 630, 640), 40, fill='#f3f7f4'); [d.text((85, y), t, font=font('sans', 82), fill='#1d2a2a', anchor='lm') for t, y in (('Mándeme el', 320), ('código que', 430), ('le llegó', 540))]; d.rounded_rectangle((250, 730, 655, 920), 40, fill='#bfe8c4'); d.text((452, 825), 'No.', font=font('sans', 130), fill='#14401f', anchor='mm'); d.rounded_rectangle((60, 1300, 640, 1440), 60, fill='#c0262c'); d.text((350, 1370), 'BLOQUEAR', font=font('sans', 76), fill='#fff', anchor='mm'); mp = os.path.join(assets3d.PH, f'w{os.getpid()}-msg.png'); M.save(mp)
telefono((.13, -.13, .001), -12, mp, glow=1.4, s=1.35)
leo((.32, .12, 0), .07, -46, (-.3, -.3))
fondo('qwantani_night_puresky', .5, .3); area((1.3, -.8, 1.1), (.1, .05, .1), .5, 11, (1, .74, .46)); area((-1.2, -1.1, 1.3), (0, .1, .1), 1.2, 7, (.6, .75, 1)); area((0, .2, 1.8), (0, 1, .4), 1, 7, (1, .8, .55))
camera((.05, -1.0, .43), (.02, .1, .15), 39, 2.4, (.02, .0, .08)); EXP = .6
