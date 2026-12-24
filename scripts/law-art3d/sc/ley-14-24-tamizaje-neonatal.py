from x_c import *
import x_d as X
# the heel test card with its five drops, a pair of knitted bootees, a folded blanket, the morning in the shutters
mesa(2.4, .9, 'white_planks_clean', '#f3e6d6', 1.1, y=.1); tablas(1.3, '#a9d8cf', -2.6, 2.6, -.8, 2.6, win=((-.45, .72, 1.1, .95, None),), marco_='#fffaf0')
p = words(1300, 860, [('TAMIZAJE NEONATAL', .12, 'sans', .095, '#ffffff'), ('Prueba del talón', .27, 'serifi', .075, '#1f5f66'), ('Ley 14-24 · primeros 7 días', .92, 'sans', .05, '#1f5f66')], '#fbf6e9')
im = Image.open(p).convert('RGB'); h = Image.open(words(1300, 180, [('TAMIZAJE NEONATAL', .5, 'sans', .5, '#ffffff')], '#1f7a80')); im.paste(h, (0, 0)); d = ImageDraw.Draw(im); r = random.Random(3)
for i in range(5):
    x = 170 + i * 240; d.ellipse((x - 92, 392 - 0, x + 92, 576), outline='#7d8f8d', width=5)
    for j in range(5): a, b = r.uniform(-9, 9), r.uniform(-9, 9); q = r.uniform(56, 72); d.ellipse((x + a - q, 484 + b - q * .96, x + a + q, 484 + b + q * .96), fill=('#a3262a', '#9a2024', '#aa2c2e')[j % 3])
d.line((90, 690, 1210, 690), fill='#a9b6b2', width=4)
sheet(guarda(im), .42, .278, (-.1, -.08, .012), (14, 0, 7), .02); box((.3, .05, .035), (-.12, .045, .0), tex('rough_wood', .4), (0, 0, .12), .004)
X.prenda('#f6d58a', (.3, .19, 0), -8, .34, .26, .06, 3); X.prenda('#ffffff', (.3, .19, .06), -3, .3, .23, .035, 5)
patuco((.215, -.1, 0), 28, '#f2b9a5', 1.25); patuco((.33, -.13, 0), -8, '#f2b9a5', 1.25)
leo((.32, .2, .093), .098, -22, (-.4, -.45))
X.frasco((-.47, .16, 0), .12, .03, '#cfe6ea', None, '#f2f2ee'); model('potted_plant_02', (-.62, .34, 0), 20, .75)
patio(-.9, 7, 3.8); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .6); sun(33, -40, 4, .6, (1, .88, .7)); area((1.2, -1.4, 1.6), (0, .1, .1), 1.5, 15, (1, .97, .92)); hojas_sombra((-.4, 1, .4), 33, -40, 5, 1.3, 5, 2)
camera((.02, -1.2, .5), (.02, .1, .17), 38, 3.6, (.05, -.05, .08)); EXP = .1
