from x_c import *
pisom(0, c=('#f1e6cd', '#b5452f', '#2f6f78', '#e0b354'), estilo=0); tablas(1.5, '#58bdb4', -3.4, 3.4, 0, 3.0, marco_='#f4ecd8', win=((-1.75, 1.45, .9, 1.1, None),))
# blue cloth on a line
v = []; F = []; N, M = 60, 40
for i in range(N + 1):
    for j in range(M + 1): x = (i / N - .5) * 1.15; z = 2.02 - 1.35 * j / M; v.append((x - .3, 1.38 + .022 * math.sin(x * 26 + math.sin(j * .06) * 1.2) * (.35 + j / M), z - .02 * math.sin(math.pi * i / N * 3) ** 2 * (1 - j / M)))
F = [(i * (M + 1) + j, (i + 1) * (M + 1) + j, (i + 1) * (M + 1) + j + 1, i * (M + 1) + j + 1) for i in range(N) for j in range(M)]; mesh('tela', v, F, tex('cotton_jersey', .5, '1k', tint='#5f9fe6'), sm=True)
tubo([(-1.1, 1.36, 2.05), (-.3, 1.36, 2.0), (.5, 1.36, 2.05)], .004, col('soga2', '#e8dcc0', .9)); [box((.014, .035, .06), (x, 1.36, 1.99), col('pinza', '#e9c48a', .7), bev=.003) for x in (-.82, -.48, -.12, .22)]
pon('painted_wooden_stool', (-.28, .82, 0), 14, 1.05); leo((-.28, .82, .597), .125, -28, (-.45, .1))
def tri():
    m = col('osc', '#1d2023', .4); H = .92
    for a in (.3, 2.4, 4.5): d = Vector((math.cos(a) * .3, math.sin(a) * .3, -H)); q = lathe([(.011, 0), (.009, d.length)], (0, 0, H), m, 14); q.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    lathe([(.016, H - .05), (.016, H + .06), (.04, H + .06), (.04, H + .075), (0, H + .075)], (0, 0, 0), m, 24)
    pon('Camera_01', (0, 0, H + .075), 0, 1.4)
grp(tri, (-.8, .3, 0), 150)
W, H = 1370, 864; im = Image.open(words(W, H, [('REPÚBLICA DOMINICANA', .1, 'serifb', .072, '#173a63'), ('CÉDULA DE IDENTIDAD Y ELECTORAL', .195, 'sans', .05, '#a3261c')], '#e4eef0')).convert('RGB'); d = ImageDraw.Draw(im)
for k in range(26): d.line([(x, 260 + k * 26 + 16 * math.sin(x / 80 + k * .5)) for x in range(0, W, 14)], fill='#cfe0e2', width=3)
d.rounded_rectangle((70, 250, 420, 700), 18, fill='#f7f8f6', outline='#8aa3ad', width=5); cx, cy = 245, 470; rr = random.Random(3)
for k in range(13):
    q = 14 + k * 12.5
    for a0 in range(0, 360, 60): (rr.random() < .86) and d.arc((cx - q * .8, cy - q * 1.1, cx + q * .8, cy + q * 1.1), a0 + rr.randint(0, 14), a0 + 60 - rr.randint(0, 10), fill='#2b3a4a', width=7)
f = Image.open(words(900, 560, [('NOMBRE', .08, 'sans', .07, '#5a6b75', .2), ('LUGAR DE NACIMIENTO', .33, 'sans', .07, '#5a6b75', .395), ('NACIONALIDAD', .58, 'sans', .07, '#5a6b75', .295), ('DOMINICANA', .7, 'sans', .115, '#1b2733', .36)], '#e4eef0')).crop((60, 0, 900, 560)); im.paste(f, (470, 235))
for y, L in ((.17, ((0, 230), (255, 180))), (.43, ((0, 200), (225, 260)))): [d.rounded_rectangle((490 + a, 235 + 560 * y, 490 + a + b, 235 + 560 * y + 34), 8, fill='#33434f') for a, b in L]
d.rounded_rectangle((1130, 560, 1290, 690), 20, fill='#d9b45a', outline='#8a6a2a', width=5); [d.line((1130, 560 + y, 1290, 560 + y), fill='#8a6a2a', width=4) for y in (43, 87)]; [d.line((x, 560, x, 690), fill='#8a6a2a', width=4) for x in (1183, 1237)]; d.rectangle((0, H - 80, W, H), fill='#173a63')
po = Image.open(words(1500, 1330, [('SU CÉDULA', .1, 'serifb', .12, '#fff6e0'), ('Su voz y su nombre', .93, 'serifi', .06, '#fff6e0')], '#c8553d')); po.paste(im.resize((1300, 820)), (100, 250)); marco(guarda(po), .95, .84, (.86, 1.46, 1.34), 0, '#f4ecd8', .03)
def mes():
    pon('painted_wooden_nightstand', (0, 0, 0), -8, .95)
    tampon((.0, -.06, .575), -12, '#101a3a')
grp(mes, (.72, .95, 0)); pon('potted_plant_02', (1.35, 1.0, 0), 0, 1.0)
patio(-.4, 4, 4.5); fondo('kloofendal_48d_partly_cloudy_puresky', .45, .65); sun(32, -42, 4, .6, (1, .88, .68)); area((1.6, -1.6, 2.2), (0, .8, 1), 1.6, 40, (1, .95, .88))
camera((.1, -1.75, 1.3), (.02, .9, 1.08), 35, 4, (-.2, .8, .9)); EXP = .1
