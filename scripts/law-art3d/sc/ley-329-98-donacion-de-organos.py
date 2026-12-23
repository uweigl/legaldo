from x_c import *
# a family table in the morning: a sewn red heart, the donor's card (invented, no seal), two cups for the talk at home
mesa(2.4, .8, 'wood_table_001', '#ffdcb8', .9); tablas(1.3, '#8cc6d6', -2.6, 2.6, -.8, 2.6, win=((-.45, .62, 1.25, 1.0, None),), marco_='#fffaf0')
def corazon(s=.17, h=.055):
    N, M = 120, 26; v = []; f = []; m = tex('cotton_jersey', .12, '1k', tint='#e0263a')
    def B(t): return 16 * math.sin(t) ** 3 / 17, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 2.5) / 17
    for sg in (1, -1):
        b0 = len(v)
        for j in range(M + 1):
            q = j / M
            for i in range(N): x, y = B(2 * math.pi * i / N); z = sg * h * (max(0, 1 - q ** 2.6)) ** .55 * (1 + .05 * math.sin(i * .9) * q); v.append((x * q * s, z, y * q * s))
        for j in range(M):
            for i in range(N): a, b = b0 + j * N + i, b0 + j * N + (i + 1) % N; f.append((a, b, b + N, a + N) if sg < 0 else (a, a + N, b + N, b))
    mesh('corazon', v, f, m, sm=True); hilo = col('hilo', '#fff3e0', .7)
    for i in range(0, 60):   # the running stitch
        t = 2 * math.pi * i / 60; x, y = B(t); x2, y2 = B(t + .055); q = .88; zz = -h * (1 - q ** 2.6) ** .55 - .0015; tubo([(x * q * s, zz, y * q * s), (x2 * q * s, zz, y2 * q * s)], .0014, hilo)
grp(corazon, (-.06, .06, .148), 6, 1, (-12, 0))
lathe([(0, 0), (.06, 0), (.066, .01), (.09, .07), (.094, .12), (.078, .19), (.048, .25), (.044, .3), (.056, .335), (.05, .335), (.038, .3), (.04, .25), (0, .24)], (-.06, .225, 0), plain('jarra', '#e9c98a', .35, Coat_Weight=.4), 80); tubo([(.03, .225, .15), (.075, .225, .2), (.07, .225, .27), (-.012, .225, .3)], .009, plain('jarra', '#e9c98a', .35, Coat_Weight=.4))   # the water jug the heart leans on
def carnet():
    im = Image.open(words(1360, 860, [('CARNET DE DONANTE', .17, 'sans', .085, '#ffffff'), ('Donar es dar vida', .87, 'serifi', .075, '#1f5f7a')], '#fbfaf5')).convert('RGB'); a = Image.new('RGB', im.size, '#1f7a86'); im2 = im.copy(); q = ImageDraw.Draw(im2); q.rectangle((0, 0, 1360, 250), fill='#1f7a86'); t = Image.open(words(1360, 250, [('CARNET DE DONANTE', .52, 'sans', .4, '#ffffff')], '#1f7a86')).convert('RGB'); im2.paste(t, (0, 0)); q = ImageDraw.Draw(im2)
    c = [(330 + 11 * 16 * math.sin(k / 30 * math.pi) ** 3, 470 - 11 * (13 * math.cos(k / 30 * math.pi) - 5 * math.cos(k / 15 * math.pi) - 2 * math.cos(k / 10 * math.pi) - math.cos(k / 7.5 * math.pi))) for k in range(60)]; q.polygon(c, fill='#d8283a'); [q.rounded_rectangle((640, y, x, y + 34), 14, fill='#c9d4d6') for y, x in ((350, 1220), (440, 1080), (530, 1160))]
    box((.176, .112, .004), (0, 0, .002), col('pvc', '#fbfaf5', .3), bev=.0015); sheet(guarda(im2), .172, .108, (0, 0, .0044), (0, 0, 0), thick=.0002)
grp(carnet, (.12, -.17, .012), -10, 1.15, (9, 0))
taza((-.36, -.02, 0), '#f3efe6'); taza((-.27, -.2, 0), '#8fc7bd', rot=70)
leo((.37, .07, 0), .1, -26, (-.45, -.25))
patio(-.9, 7, 3.6); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .65); sun(30, -48, 4, .6, (1, .87, .68)); area((1.2, -1.4, 1.6), (0, .1, .1), 1.5, 15, (1, .96, .9)); hojas_sombra((-.4, 1, .4), 30, -48, 5, 1.3, 9, 2)
camera((.0, -1.2, .46), (.01, .08, .175), 38, 3.4, (.0, -.02, .12)); EXP = .1
