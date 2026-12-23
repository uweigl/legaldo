from x_d import *
box((1.9, .85, .04), (0, .12, -.02), tex('black_walnut_veneer_01', 1.1, '2k', rough=.3), bev=.006)
from PIL import Image, ImageDraw; from rd3d import font
p = words(1600, 1000, [], '#0d2338'); im = Image.open(p); d = ImageDraw.Draw(im); d.rectangle((0, 0, 1600, 90), fill='#123a5c'); [d.ellipse((34 + 46 * k, 32, 60 + 46 * k, 58), fill=c) for k, c in enumerate(('#e2614f', '#e8b84a', '#58b36a'))]
d.rounded_rectangle((640, 330, 960, 590), 34, fill='#59c3e8'); d.arc((695, 170, 905, 470), 180, 360, fill='#59c3e8', width=44); d.ellipse((768, 410, 832, 474), fill='#0d2338'); d.rectangle((786, 455, 814, 530), fill='#0d2338'); d.text((800, 690), 'SUS DATOS', font=font('sans', 92), fill='#ffffff', anchor='mm'); d.rounded_rectangle((520, 780, 1080, 870), 45, fill='#0a1a2a', outline='#59c3e8', width=5); [d.ellipse((600 + 52 * k, 812, 628 + 52 * k, 840), fill='#cfe9f4') for k in range(9)]; im.save(p)
laptop((.0, .12, 0), -4, p, 1.7)
candado((.115, -.09, .0), -24, 1.15); llave((.18, -.17, 0), 35, 1.3); llave((.19, -.155, .001), -15, 1.25, '#b9bcc0')
D1 = C.hoja(1240, 1650, [('HISTORIAL DE CRÉDITO', .1, 'sans', .036), ('Lo que dicen de usted', .15, 'serifi', .028)], y0=.22, y1=.8, tipo=16)
im = Image.open(D1); d = ImageDraw.Draw(im); d.rectangle((150, 700, 1090, 752), fill='#f4e04a'); d.text((180, 726), 'Dato equivocado: corregir', font=font('serifi', 44), fill='#a01c1c', anchor='lm'); im.save(D1)
sheet(D1, .216, .287, (.36, .0, .002), (0, 0, -17), .02); sheet(D1, .216, .287, (.375, .015, .0008), (0, 0, -9), .01); boli((.34, -.05, .004), 40, '#23262c')
A.lentes((.39, .08, .006), 160)
model('potted_plant_04', (.56, .33, 0), 0, 1.0)
leo((-.36, .17, 0), .108, 42, (.4, -.1))
# lamp glow and the night outside, behind louvres
B.punto((.45, .16, .42), 3.2, (1, .72, .42), .04); area((.55, .2, .62), (.12, -.02, 0), .16, 9, (1, .74, .45))
wl = tex('blue_plaster_wall', 2.2, '2k', tint='#a9b8c9'); y = 1.4
A.pared_tablas if 0 else None
box((1.6, .1, 3), (-1.62, y, .5), wl, bev=0); box((2.6, .1, 3), (1.75, y, .5), wl, bev=0); box((1.4, .1, 1), (-.2, y, -.55), wl, bev=0); box((1.4, .1, 1), (-.2, y, 1.7), wl, bev=0)
wd = paint('marco-n', '#d9d2c2', .5, .4); [box((.05, .14, 1.3), (-.2 + s * .64, y - .02, .57), wd) for s in (-1, 0, 1)]; [box((1.33, .14, .05), (-.2, y - .02, z), wd) for z in (-.04, 1.2)]; persiana(.62, 1.24, (-1.16, y - .1, .58), paint('hoja-n', '#e2b13c', .5, .4)); persiana(.62, 1.24, (.76, y - .1, .58), paint('hoja-n', '#e2b13c', .5, .4))
r = random.Random(5)
for i in range(70): c = r.choice(((1, .7, .35), (1, .82, .55), (.8, .9, 1), (1, .55, .25))); m = NT('luz%d' % i); m.set(Base_Color=(0, 0, 0, 1), Emission_Color=(*c, 1), Emission_Strength=r.uniform(3, 14)); ball(.09, (r.uniform(-9, 6), r.uniform(26, 34), r.uniform(-1.6, 2.4) * r.random()), m.mat, sub=1)
o = palma((-2.6, 11, -5), 6.6, 1, 4, 4)
ojo('qwantani_dusk_2_puresky', .7, .22, .5); area((-1.3, 1.1, 1.2), (0, 0, .1), .9, 9, (.45, .62, 1))
camera((.1, -1.05, .5), (.05, .1, .14), 42, 2.8, (.0, .05, .1)); EXP = .55
