from x_c import *
def per(seed, tit, cab, w=1000, h=1350):
    r = random.Random(seed); im = Image.open(words(w, h, [(tit, .08, 'serifb', .075), (cab, .2, 'serifb', .05)], '#eee6d2', '#1d1a16')).convert('RGB'); d = ImageDraw.Draw(im); [d.line((50, y * h, w - 50, y * h), fill='#1d1a16', width=k) for y, k in ((.14, 5), (.245, 3))]; cw = (w - 100 - 40) / 3
    for c in range(3):
        x0 = 50 + c * (cw + 20); y = .265 * h
        while y < .95 * h:
            if c < 2 and .26 * h < y < .6 * h: y += 10; continue
            x = x0
            while x < x0 + cw - 8: L = r.uniform(14, 52); d.rectangle((x, y, min(x0 + cw, x + L), y + 7), fill='#6d675c'); x += L + 8
            y += 17 if r.random() > .06 else 32
    X0, Y0, W_, H_ = 50, .27 * h, int(2 * cw + 20), int(.31 * h); ph = Image.new('RGB', (W_, H_), ('#9cc4d8', '#e6b98a', '#a9cdb0', '#d8b0b0')[seed % 4]); q = ImageDraw.Draw(ph); k = seed % 4
    if k == 0: q.rectangle((0, H_ * .6, W_, H_), fill='#2f7f9a'); q.polygon([(W_ * .3, H_ * .62), (W_ * .7, H_ * .62), (W_ * .63, H_ * .74), (W_ * .36, H_ * .74)], fill='#c2562a'); q.polygon([(W_ * .5, H_ * .15), (W_ * .5, H_ * .58), (W_ * .75, H_ * .58)], fill='#f4ecd8')
    if k == 1: q.polygon([(0, H_ * .7), (W_ * .35, H_ * .3), (W_ * .6, H_ * .6), (W_ * .8, H_ * .42), (W_, H_ * .66), (W_, H_), (0, H_)], fill='#4f7a4a'); q.ellipse((W_ * .66, H_ * .08, W_ * .8, H_ * .32), fill='#fbe9a8')
    if k == 2: q.rectangle((0, H_ * .75, W_, H_), fill='#8a6a4a'); q.rectangle((W_ * .3, H_ * .42, W_ * .7, H_ * .85), fill='#d8573a'); q.polygon([(W_ * .24, H_ * .44), (W_ * .5, H_ * .18), (W_ * .76, H_ * .44)], fill='#8a8f94'); q.rectangle((W_ * .45, H_ * .55, W_ * .55, H_ * .85), fill='#f4ecd8')
    if k == 3: q.ellipse((W_ * .38, H_ * .16, W_ * .62, H_ * .86), fill='#f7f3ea', outline='#a3261c', width=9); q.arc((W_ * .2, H_ * .1, W_ * .5, H_ * .9), -60, 60, fill='#a3261c', width=8)
    im.paste(ph.filter(ImageFilter.GaussianBlur(1.2)), (int(X0), int(Y0))); return guarda(im)
piso('concrete_pavers', 0, 1.6, '#f4e6d4', 10, 6, 1); wl = paint('muroK', '#4fb0b8', .65, .6, .6, .3, '#e8dcc0'); box((10, .1, 3), (0, 1.25, 1.5), wl, bev=0); box((10, .03, .5), (0, 1.19, .25), paint('zocK', '#c8553d', .6, .5, .8, .2), bev=0)
wd = tex('wood_planks', 1, '2k', tint='#ffe0b4'); 
def kio():
    [box((.05, .05, 1.75), (s * .88, 0, .87), wd, bev=.004) for s in (-1, 1)]; box((1.85, .05, .05), (0, 0, 1.2), wd, bev=.004); box((1.85, .5, .04), (0, -.12, .5), wd, bev=.005); [box((.05, .05, .5), (s * .85, -.33, .25), wd) for s in (-1, 1)]
    T = [(0, 'EL CARACOL', 'VUELVEN LAS YOLAS'), (1, 'LA MAÑANA', 'LLUVIA BUENA EN EL VALLE'), (2, 'VOZ DEL BARRIO', 'NUEVA ESCUELA'), (3, 'EL PLAY', 'GRAN FINAL HOY')]
    for i, (k, a, b) in enumerate(T):
        x = -.63 + i * .42; sheet(per(k, a, b), .36, .486, (x, -.045, .935), (90 - 5, random.uniform(-2.5, 2.5), random.uniform(-4, 4)), .05); [box((.012, .03, .05), (x + s * .12, -.04, 1.175), col('pinza', '#e9c48a', .7), bev=.002) for s in (-1, 1)]
grp(kio, (0, .75, 0), 0)
for j, (x, n, k, a, b, rr) in enumerate(((-.55, 15, 2, 'VOZ DEL BARRIO', 'DERECHO A RECTIFICACIÓN', 5), (.52, 8, 1, 'LA MAÑANA', 'LLUVIA BUENA EN EL VALLE', -7))):
    [box((.33, .24, .0075), (x + random.uniform(-.006, .006), .62 + random.uniform(-.006, .006), .524 + i * .008), paper('per%d' % (i % 2), ('#e4dbc4', '#d3c8ae')[i % 2]), (0, 0, rad(rr + random.uniform(-2, 2))), .002) for i in range(n)]; im = Image.open(per(k, a, b)).crop((0, 0, 1000, 730)); sheet(guarda(im), .328, .238, (x, .62, .5215 + n * .008), (0, 0, rr), .008)
leo((.02, .6, .52), .115, 30, (-.5, .15)) ; pon('Megaphone_01', (.8, .56, .52), -30, .7) if False else None
pon('boombox', (.92, .35, 0), -14, .8) if False else None; pon('painted_wooden_stool', (1.12, .5, 0), 20, .9); pon('Megaphone_01', (1.12, .5, .51), -152, .85); pon('potted_plant_02', (-1.28, .7, 0), 0, .9)
fondo('kloofendal_48d_partly_cloudy_puresky', .45, .7); sun(33, -44, 4.4, .6, (1, .87, .66)); hojas_sombra((.2, 1, 1.1), 33, -44, 6, 1.6, 8, 3)
camera((.1, -1.45, 1.08), (.03, .7, .8), 35, 4, (0, .65, .75)); EXP = .3
