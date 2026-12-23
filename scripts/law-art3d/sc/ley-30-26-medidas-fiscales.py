from x_c import *
import x_a as A
# New Year's accounts on the gallery table: the 2027 calendar, the calculator, the coffee and the savings jar
A.tabla(tex('distressed_painted_planks', 1.3, '2k', tint='#f0d9a8'), 2.4, .85, y=.1, bev=.01)
wd = tex('wood_planks', .7, '1k', tint='#b8763e')
box((.36, .012, .42), (-.24, .345, .215), wd, (math.radians(-12), 0, 0), .003); box((.4, .13, .016), (-.24, .36, .008), wd, bev=.003)
G = [('2027', .3, 'serifb', .19, '#b3261e')]
import PIL.Image as PI, PIL.ImageDraw as PD
p = words(1000, 1160, G, '#fdfaf0', '#23406b'); im = PI.open(p).convert('RGB'); d = PD.Draw(im); d.rectangle((0, 0, 1000, 210), fill='#1f7f78'); d.text((500, 108), 'ENERO', font=font('sans', 110), fill='#ffffff', anchor='mm')
for k, t in enumerate('LMMJVSD'): d.text((140 + k * 120, 510), t, font=font('sans', 58), fill='#b3261e' if k == 6 else '#1f7f78', anchor='mm')
for n in range(1, 32): q = n + 3; d.text((140 + q % 7 * 120, 610 + q // 7 * 105), str(n), font=font('sans', 58), fill='#b3261e' if q % 7 == 6 else '#23406b', anchor='mm')
im.save(p)
sheet(p, .32, .372, (-.243, .334, .222), (78, 0, 0), .004)
sheet(words(900, 1200, [('MIS CUENTAS', .1, 'sans', .07, '#17395c'), ('~', .2, 'x', .012, '#777', .5, 4), ('sueldo', .42, 'serifi', .06, None, .28), ('casa', .53, 'serifi', .06, None, .28), ('herencia', .64, 'serifi', .06, None, .28), ('~', .74, 'x', .012, '#777', .4, 3)], '#fffaf0', '#2b2b2b'), .2, .266, (.0, -.09, .003), (0, 0, -9), .02)
grp(lambda: calculadora((0, 0, 0), 0, '480000'), (.2, -.12, 0), 12, 1.2); A.lapiz((-.13, -.12, .005), 74)
A.tarro((.5, .28, 0), 'AHORROS', 1.05, 70, 3); A.taza((-.44, .02, 0), 30, '#e2633f', s=1.15); A.monedas(.32, .0, 0, 5, 2); A.monedas(.365, .03, 0, 3, 5, '#c4c6c9', .0115)
leo((.23, .2, 0), .125, -26, (-.35, -.35))
w = casita((-4.0, 11, -1.0), 16, wall='#7cc3bd', trim='#fbf3df', shut='#e08a3a', door='#e08a3a'); A.flamboyan((2.6, 9.5, -1.0), 4.4, 3, 1400, 3); palma((-.6, 17, -1.0), 9, 1, 4, 3); palma((7, 19, -1), 10, 1, 8)
gr = box((60, 50, .04), (0, 26, -1.02), tex('leafy_grass', 1.6, '2k', tint='#a9c95c'), bev=0)
# gallery rail
bl = plain('baranda', '#fbf6ea', .5); box((5, .07, .05), (0, 1.5, .1), bl); [box((.04, .04, 1.1), (x * .22, 1.5, -.45), bl, bev=.004) for x in range(-11, 12)]
fondo('kloofendal_48d_partly_cloudy_puresky', .45, .9); sun(32, 44, 4.4, .6, (1, .87, .7))
camera((.04, -1.3, .56), (.03, .1, .175), 39, 3.2, (0, .05, .12)); EXP = .15
