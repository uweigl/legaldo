from x_c import *
# a comedor by the yard: the old clay ashtray now holds soil and flowers; the painted sign says no smoking
mesa(2.4, .75, 'white_planks_clean', '#dff0ea', 1.2); tablas(1.25, '#f2b56a', -2.6, 2.6, -.8, 2.6, win=((.5, .62, 1.25, 1.0, None),), marco_='#fff8ea')
p = words(900, 900, [], '#fbf7ec'); im = Image.open(p).convert('RGB'); d = ImageDraw.Draw(im)
d.rounded_rectangle((200, 420, 610, 480), 8, fill='#f7f3ea', outline='#23201c', width=12); d.rectangle((200, 420, 320, 480), fill='#d98a3a', outline='#23201c', width=12); d.rectangle((604, 426, 628, 474), fill='#e2572b')
d.line([(650, 430), (690, 380), (650, 320), (700, 260)], fill='#7d7a75', width=20, joint='curve'); d.ellipse((60, 60, 840, 840), outline='#c81e26', width=78); d.line((190, 190, 710, 710), fill='#c81e26', width=70); aviso = guarda(im)
def letrero():
    box((.4, .016, .56), (0, .009, 0), wood('tabl', '#4a2410', '#7a4220', '#a86a3a'), bev=.005); sheet(words(1000, 1400, [('AQUÍ NO', .76, 'sans', .1, '#b3151d'), ('SE FUMA', .89, 'sans', .1, '#b3151d')], '#fbf7ec'), .37, .52, (0, 0, 0), (90, 0, 0)); sheet(aviso, .32, .32, (0, -.0012, .075), (90, 0, 0), thick=.0003)
grp(letrero, (-.56, 1.2, .5), 0, 1.15)
def cenicero():
    b = plain('barro', '#b5562f', .7); lathe([(0, 0), (.085, 0), (.1, .012), (.108, .05), (.104, .056), (.092, .054), (.086, .03), (0, .028)], (0, 0, 0), b, 72)
    lathe([(0, .03), (.09, .036), (.06, .046), (0, .05)], (0, 0, 0), tex('farm_soil', .2, '1k'), 40); r = random.Random(4); v = col('tallo', '#4f8a35', .6)
    for i, (x, y, h, c) in enumerate(((-.045, .01, .17, '#f04a5a'), (.0, .035, .23, '#f7c531'), (.045, .0, .18, '#ffffff'), (-.012, -.035, .13, '#f7c531'), (.03, .045, .26, '#f04a5a'), (-.03, .05, .2, '#ffffff'))):
        lx, ly = x * 1.9, y * 1.3 - .012; tubo([(x, y, .04), ((x + lx) / 2 - .004, y, h * .55), (lx, ly, h)], .0022, v)
        n = 11
        for k in range(n): a = 2 * math.pi * k / n + i; ball(.017, (lx + math.cos(a) * .019, ly - .004, h + math.sin(a) * .019), col('pet' + c, c, .55), (1, .22, .42), (0, -a, 0), 3)
        ball(.0105, (lx, ly - .007, h), col('ojo', '#a8651c' if c != '#f7c531' else '#6a3c12', .8), (1, .6, 1), sub=3)
        for s in (-1, 1): ball(.02, (x + s * .016, y - .006, .06 + .012 * i), v, (1, .5, .16), (0, -s * .6, r.uniform(-.5, .5)), 3)
grp(cenicero, (.02, -.06, 0), 0, 1.15)
taza((-.27, -.16, 0), '#f3efe6'); leo((.36, .06, 0), .098, -28, (-.35, -.1))
patio(-.9, 11, 3.6); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .65); sun(34, -42, 4, .6, (1, .89, .72)); area((1.2, -1.4, 1.6), (0, .1, .1), 1.5, 14, (1, .97, .92)); hojas_sombra((-.4, 1, .4), 34, -42, 5, 1.3, 5, 2)
camera((.0, -1.25, .42), (-.02, .1, .235), 38, 3.4, (.02, -.06, .1)); EXP = .1
