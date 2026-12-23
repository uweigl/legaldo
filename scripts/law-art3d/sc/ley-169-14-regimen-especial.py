from x_a import *
# the window of a pink house beside the cane, seen from outside
pared_tablas('#ee9fa4', 9, 4, 1.0, -1.1, [(-.05, 1.72, 1.5, 1.2)]); ventana(-.05, 1.72, 1.5, 1.2, 1.0, -1.1, '#f6efe0', (0, 0), 28, shut='#2f8f8a')
box((1.86, .34, .045), (-.05, .86, -.0225), paint('v#f6efe0', '#f6efe0', .5, .4), bev=.008)
# inside: a dim room with a lit doorway, curtain
box((4, .05, 4), (0, 3.6, .6), paint('dentro', '#5f9f98', .7, .3), bev=0); box((.5, .03, .38), (-.2, 3.56, .75), wood('mc', '#3a1a0a', '#6a3416', '#96582e')); sheet(words(600, 440, [('Mi familia', .5, 'serifi', .2)], '#f3ead2', '#7a4a2a'), .42, .3, (-.2, 3.54, .75), (90, 0, 0), n=2)
cu = leafmat('cortina', '#f3ead8', '#fffaf0', .5)
for s in (-1, 1):
    v = []; f = []
    for i in range(61):
        for j in range(16): u = i / 60; z = j / 15; v.append((-.05 + s * (.74 - .34 * u * (1 - .35 * math.sin(math.pi * z))), 1.07 + .018 * math.sin(u * 34), .05 + 1.16 * z))
    for i in range(60):
        for j in range(15): a = i * 16 + j; f.append((a, a + 16, a + 17, a + 1))
    mesh('cort', v, f, cu, sm=True)
P = nota(1000, 1300, [('ACTA DE', .12, 'serifb', .1), ('NACIMIENTO', .22, 'serifb', .1), ('Inscripción regularizada', .33, 'serifi', .06, '#2f6a2a'), ('~', .43, 'x', .016, '#5a5348', .5, 10), ('~', .82, 'x', .016, '#5a5348', .3, 2)], '#f3ead0', '#2b2118', '#7a5a34', 3)
sheet(P, .26, .338, (-.36, .93, .167), (80, 0, 9), .012)
C = Image.new('RGB', (860, 540), '#dfe8ea'); d = ImageDraw.Draw(C); d.rectangle((0, 0, 860, 140), fill='#1f5f7a'); d.text((430, 70), 'CÉDULA', font=font('sans', 92), fill='#fff', anchor='mm'); d.rectangle((50, 190, 290, 490), fill='#b9ccd2'); d.ellipse((115, 225, 225, 345), fill='#7f98a2'); d.pieslice((75, 360, 265, 600), 180, 360, fill='#7f98a2'); d.rectangle((40, 490, 300, 540), fill='#dfe8ea'); [d.rectangle((340, y, 340 + w_, y + 24), fill='#5a6f7a') for y, w_ in ((210, 420), (270, 340), (330, 400), (390, 240), (450, 300))]; cp = os.path.join(assets3d.PH, f'w{os.getpid()}-ced.png'); C.save(cp)
sheet(cp, .15, .094, (-.06, .82, .049), (72, 0, -8), n=2, thick=.0012, rough=.2)
model('planter_pot_clay', (.52, .87, 0), 0, .5) if False else lathe([(0, 0), (.045, 0), (.06, .1), (.066, .1), (.068, .118), (.058, .118), (.054, .1), (0, .1)], (.5, .86, 0), plain('barro', '#b8623a', .8), 48); [tubo([(.5, .86, .1), (.5 + .05 * math.cos(a), .86 + .05 * math.sin(a), .19), (.5 + .1 * math.cos(a), .86 + .1 * math.sin(a), .17 + .03 * math.sin(a * 3))], .004, leafmat('sabila', '#3f7a4a', '#8fb86a', .2)) for a in [k * .7 for k in range(9)]]
leo((.24, .85, 0), .072, -38, (-.4, -.1))
# cane beside the house
cana((-6.5, -2.1, -.6, .6, -1.1), 0, 2) 
fondo('qwantani_late_afternoon_puresky', .5, .9); sun(27, -48, 4.8, .6, (1, .82, .58)); sombra_palma((-2.0, -.6, 1.7), (0, 15, 30), .9)
camera((.2, -.98, .4), (.0, .95, .3), 36, 3.4, (-.1, .88, .15)); EXP = -.25
