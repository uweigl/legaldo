from x_c import *
pisom(0, c=('#efe3c8', '#2f6f78', '#b5452f', '#d9a441'), estilo=1)
def cas(): casita((0, 0, 0), 0, 6, 4.5, 2.7, '#7cc3bd', gallery=1.7, roof='#d8573a')
grp(cas, (-.3, .42, 0), 20, .075)
carrito((.02, .1, 0), -28, '#e0a21c', 1.55)
def cof():
    pon('treasure_chest', (0, 0, 0), 0, .33) if False else None
    m = wood('cofre', '#4a2410', '#7a4220', '#a86a3a'); W, Dp, H = .24, .16, .1
    box((W, Dp, .01), (0, 0, .005), m); [box((W, .01, H), (0, s * Dp / 2, H / 2), m, bev=.002) for s in (-1, 1)]; [box((.01, Dp, H), (s * W / 2, 0, H / 2), m, bev=.002) for s in (-1, 1)]; box((W + .01, .012, Dp + .01), (0, Dp / 2 + .02, H + Dp / 2 - .004), m, (rad(-14), 0, 0), .003); [box((.02, .004, .05), (x, -Dp / 2 - .006, H - .02), col('lat3', '#c9a24a', .3, 1), bev=.001) for x in (-.08, .08)]
    monedas(330, 0, 0, .012, .066, .07, 3, True); [monedas(90, x, 0, .012, .06, .06, 6, True) for x in (-.045, .045)]
grp(cof, (.36, .34, 0), -16, 1.15)
P = hoja(1000, 1350, [('DECLARACIÓN', .12, 'serifb', .062, '#1f3f5f'), ('JURADA', .19, 'serifb', .062, '#1f3f5f'), ('de patrimonio', .25, 'serifi', .042)], 4, y0=.32, y1=.7, rows=5, firma_=True, sello=(.75, .85, .12, '#a3261c'), seed=9, bg='#fbf6e8')
im = Image.open(P); d = ImageDraw.Draw(im); [d.line((820 + 0, 505 + i * 92, 845, 530 + i * 92, 890, 470 + i * 92), fill='#2f7a4a', width=12, joint='curve') for i in range(4)]; im.save(P)
sheet(P, .27, .365, (-.17, -.12, .002), (0, 0, 14), .035); llavero((.18, -.14, 0), 30, 'CASA', '#a3362a'); 
leo((.13, .4, 0), .085, 22, (-.45, -.5)); tablas(1.25, '#f4d27a', -3, 3, 0, 2.6, win=((.75, 1.3, .9, 1.0, '#2f7f86'),)); pon('potted_plant_02', (-.95, .85, 0), 0, .8); pon('potted_plant_01', (1.05, .8, 0), 0, .7)
patio(-.3, 7, 4); fondo('kloofendal_48d_partly_cloudy_puresky', .5, .75); sun(31, -44, 4.3, .6, (1, .86, .64)); hojas_sombra((.3, 1.2, .5), 31, -44, 6, 1.4, 2, 2)
camera((.03, -1.2, .7), (.02, .24, .12), 38, 3.5, (0, .1, .1)); EXP = .1
