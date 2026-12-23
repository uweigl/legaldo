from x_c import *
pisom(0, c=('#f3ead6', '#7fb0b0', '#d9b45a', '#c87a5a'), estilo=2); tablas(1.3, '#5cc0b8', -3, 3, 0, 2.6, win=((.98, 1.02, .85, .95, '#f4ecd8'),))
C = ['#d8382c', '#ee8a26', '#f3c62f', '#4d9e4a', '#2f7fc4', '#6b4a9e']; r = random.Random(3)
def blk(x, y, z, c, a): box((.075, .075, .075), (x, y, z), paint('blk' + c, c, .4, .15, 4, .1, '#d9b98a'), (0, 0, a), .007)
for i, c in enumerate(C): blk(-.42 + i * .118, -.18 + i * .018, .0375, c, r.uniform(-.08, .08))
blk(-.62, .1, .0375, C[4], .2); blk(-.52, .13, .0375, C[2], -.15); blk(-.57, .115, .1125, C[0], .05)
audifonos((.42, .08, 0), -24, '#2f7fc4', 1.45)
def ic(k):
    im = Image.new('RGB', (400, 480), '#fffdf6'); d = ImageDraw.Draw(im); d.rounded_rectangle((12, 12, 388, 468), 30, outline=C[k], width=20)
    if k == 0: d.ellipse((130, 170, 270, 310), fill='#f3b52f'); [d.line((200 + math.cos(a) * 92, 240 + math.sin(a) * 92, 200 + math.cos(a) * 130, 240 + math.sin(a) * 130), fill='#f3b52f', width=16) for a in [i * .785 for i in range(8)]]
    if k == 1: d.polygon([(200, 180), (90, 155), (90, 320), (200, 345)], fill='#f4e9d0', outline='#7a4a26'); d.polygon([(200, 180), (310, 155), (310, 320), (200, 345)], fill='#fbf4e2', outline='#7a4a26'); [d.line((225, 210 + i * 32, 290, 197 + i * 32), fill='#9a8a70', width=7) for i in range(4)]; [d.line((110, 197 + i * 32, 175, 210 + i * 32), fill='#9a8a70', width=7) for i in range(4)]
    if k == 2: d.ellipse((105, 155, 295, 345), fill='#e8f1f4', outline='#7a9aa8', width=10); d.ellipse((145, 195, 255, 305), fill='#d9803a'); d.line((75, 160, 75, 340), fill='#8a8f94', width=12); d.line((325, 160, 325, 340), fill='#8a8f94', width=12)
    if k == 3: d.rectangle((115, 235, 285, 350), fill='#7cc3bd'); d.polygon([(90, 240), (200, 140), (310, 240)], fill='#c2562a'); d.rectangle((175, 270, 225, 350), fill='#f4ecd8')
    return guarda(im)
box((.98, .025, .27), (-.62, 1.27, .8), wood('corch', '#8a5a30', '#b5834e', '#d2a56e', .7, coat=0), bev=.004)
for i in range(4): sheet(ic(i), .19, .228, (-.62 + (i - 1.5) * .225, 1.25, .8), (90, r.uniform(-2, 2), 0), thick=.002, n=2)
puf((.06, .62, 0), .34, .34, tex('denim_fabric', .5, '1k', tint='#ffb08a') if False else leather('pufn', '#e0703c')); leo((.06, .56, .325), .105, -24, (-.25, -.55))
patio(-.5, 9, 4); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .6); ventana((0, .3, .2), 34, 48, 5.5, (1, .88, .7), w=2.0, h=1.7, gap=.17, blade=.06, dist=2.6, cols=2); area((-1.6, -1.5, 2), (0, .3, .2), 1.6, 45, (1, .96, .9)); area((1.4, -1, 1.6), (.3, .8, .5), 1.2, 18)
camera((.0, -1.55, .62), (.02, .3, .34), 36, 3.5, (0, .1, .15)); EXP = .1
