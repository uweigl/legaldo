from x_a import *
import x_d as X, x_b as B
# the counter of a neighbourhood lottery shop: the clock, the warning, the ID card, a paid ticket
pared_tablas('#e8b84a', 5, 3, 1.0, -.45, ((-.9, 1.05, .7, .95),)); ventana(-.9, 1.05, .7, .95, 1.0, -.45, '#f6efdf', (1, 1), 0)
tabla(tex('blue_painted_planks', 1.1, '2k', tint='#bfeee6'), 2.8, .7, .045, .1)
sign(['PROHIBIDO', 'A MENORES DE 18'], .5, .24, (-.2, .955, .72), 0, '#fbf6e8', '#b3151d', 'sans', '#b3151d', .6)
sign(['Jugar puede provocar', 'adicción y afectar', 'la salud'], .5, .27, (-.2, .955, .4), 0, '#1d3557', '#ffffff', 'sans', '#f2c521', .44)
c = Image.new('RGB', (800, 800), '#fbf8ef'); d = ImageDraw.Draw(c)
for i in range(60): a = i * math.pi / 30; q = 330 if i % 5 else 295; d.line((400 + 360 * math.sin(a), 400 - 360 * math.cos(a), 400 + q * math.sin(a), 400 - q * math.cos(a)), fill='#1d1d1f', width=6 if i % 5 else 16)
for a, L, w in ((math.radians(125), 190, 26), (math.radians(60), 290, 16)): d.line((400, 400, 400 + L * math.sin(a), 400 - L * math.cos(a)), fill='#1d1d1f', width=w)
d.ellipse((378, 378, 422, 422), fill='#b3151d'); cp = words(10, 10, []) ; c.save(cp)
sheet(cp, .25, .25, (.42, .95, .7), (90, 0, 0)); ring = plain('aro', '#2f7f86', .3, 0, Coat_Weight=.6); torus(.142, .026, (.42, .948, .7), ring, (90, 0, 0))
for s in range(4): a = R_(45 + 90 * s); box((.12, .012, .05), (.42 + math.cos(a) * .168, .957, .7 + math.sin(a) * .168), plain('nada', '#e8b84a', .8), (0, -a + R_(90), 0), 0) if 0 else None
t = words(620, 1100, [('BANCA LA SUERTE', .07, 'sans', .05), ('QUINIELA', .17, 'sans', .06), ('23', .33, 'sans', .17), ('RD$ 50.00', .48, 'sans', .06), ('~', .57, 'x', .009, '#6b665c', .5, 3), ('PAGADO', .74, 'sans', .11, '#1f7a4c'), ('Ley 86-26', .9, 'sans', .045)], '#fdfbf4', '#1d1b19')
sheet(t, .13, .23, (-.0, .0, .014), (14, 0, 10), .03)
i_ = words(1000, 630, [('REPÚBLICA DOMINICANA', .1, 'sans', .07, '#1d3557'), ('CÉDULA', .27, 'sans', .11, '#b3151d'), ('Mayor de edad', .52, 'serifb', .085), ('~', .67, 'x', .02, '#7c8da0', .5, 4)], '#dfeaf2', '#1d3557')
sheet(i_, .15, .095, (-.22, -.06, .008), (8, 0, -14), .006, .001, .3)
monedas(.13, -.05, 0, 7, 2); fajo((-.4, .08, 0), 24, '#4f8a72', .012)
for a, b, x, y, r in ((6, 6, .47, .02, 24), (5, 3, .54, .1, 110), (2, 1, .42, -.06, 70)): X.domino(a, b, (x, y, 0), r)
leo((.27, .12, 0), .118, -20, (-.45, -.25))
fondo('kloofendal_48d_partly_cloudy_puresky', .42, .6); sun(36, -36, 4.2, .6, (1, .87, .68)); area((1.2, -1.5, 1.4), (0, .2, .2), 1.4, 16, (1, .96, .9)); sombra_palma((-1.4, -1.6, 2.4), (0, 20, 30), .9)
camera((.06, -1.36, .5), (.06, .3, .285), 36, 4, (.1, .05, .15)); EXP = .1
