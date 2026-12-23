from x_e import *
# seen from above on a farmyard table: the cheque for the pigs, a straw hat, two mangoes, leaf shadows
tablones(paint('mesaag', '#7fb5ae', .55, .8, 2.2, .35, '#a98b62'), 1.9, 1.2, 8, y=.1, th=.035)
W_, H_ = 1900, 830; im = Image.open(words(W_, H_, [], '#d8e4d2')).convert('RGB'); d = ImageDraw.Draw(im)
for k in range(130): d.line([(x, 415 + 330 * math.sin(k * .05 + x * .0032) * math.cos(k * .024)) for x in range(0, W_ + 20, 20)], fill='#c2d5c5', width=1)
g = '#1d3b30'; d.rectangle((26, 26, W_ - 26, H_ - 26), outline=g, width=8); d.text((90, 130), 'CHEQUE', font=tipo('serifb', 150), fill=g, anchor='lm'); d.text((1130, 120), 'Fecha', font=tipo('serifi', 60), fill=g, anchor='lm'); d.line((1310, 142, 1800, 142), fill=g, width=4)
d.text((90, 310), 'Páguese a', font=tipo('serifi', 64), fill=g, anchor='lm'); d.line((400, 340, 1330, 340), fill=g, width=4); d.rectangle((1380, 250, 1810, 354), outline=g, width=5, fill='#e9f0e4'); d.text((1405, 302), 'RD$', font=tipo('serifb', 66), fill=g, anchor='lm')
d.text((90, 460), 'La suma de', font=tipo('serifi', 64), fill=g, anchor='lm'); d.line((430, 490, 1580, 490), fill=g, width=4); d.text((1620, 460), 'pesos', font=tipo('serifi', 60), fill=g, anchor='lm'); d.text((90, 700), 'Por', font=tipo('serifi', 64), fill=g, anchor='lm'); d.line((210, 730, 860, 730), fill=g, width=4); d.line((1130, 690, 1800, 690), fill=g, width=4); d.text((1465, 738), 'Firma', font=tipo('serifi', 52), fill=g, anchor='mm')
k = '#15235c'; d.text((430, 334), 'Altagracia Peña', font=tipo('mano', 140), fill=k, anchor='ls'); d.text((235, 724), 'tres cerdos', font=tipo('mano', 118), fill=k, anchor='ls'); d.text((460, 484), 'Quince mil', font=tipo('mano', 130), fill=k, anchor='ls'); firma(d, 1190, 640, 500, k, 4, 9)
tal = words(560, 830, [('Talón', .12, 'serifi', .1), ('~', .32, 'x', .02, '#7f9a8c', .5, 4)], '#e2ebdc', g); K = 1.25
def ch(): box((.262, .083, .006), (0, 0, .003), paper('chk', '#e4ebe0'), bev=.0005); sheet(guarda(im), .19, .083, (.036, 0, .0068), curl=.004); sheet(tal, .0555, .083, (-.089, 0, .0066), curl=.002)
grupo(ch, (-.01, -.07, 0), 7, K); pl = boli((0, 0, 0), 0, '#7a1e22'); pl.rotation_euler = (0, R_(86), R_(-38)); pl.location = (.13, -.12, .006)
model('fishermans_hat', (-.3, .1, .035), 30, 1.0); mango((.3, .02, .04), (0, 0, 40), 1, 0); mango((.38, .1, .041), (0, 0, 160), 1.05, 1); hojas_mesh([(.33, .13, .012, .03)], 5, .3, leafmat('mgh', '#1f4a18', '#6f9a34', .35), 3, (.13, .17), .27)
model('wooden_bowl_01', (-.42, -.2, 0), 0, 1) if False else None
leo((.07, .13, 0), .074, -14, (-.25, -.85))
debajo(.75, ground, tex('park_dirt', 2.4, '2k'), (40, 40), 10, .04)
sky('kloofendal_48d_partly_cloudy_puresky', .6, 100); sun(48, -58, 5.6, .6, (1, .9, .74)); sombra_palma((-1.3, -.9, 1.5), (0, 25, 20), .6); sombra_palma((-.9, .9, 1.7), (0, 25, -40), .6, 6)
camera((.03, -.6, .63), (.02, .05, .045), 36, 5, (.02, .0, .02)); EXP = -.1
