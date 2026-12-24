from x_a import *
from x_c import pon, _sz
import x_c as C
# a folding table in the park: the sheet with names, two pens on a string, and the bill that wants to become law
ground(tex('leafy_grass', 1.6, '2k', tint='#b9cf78'), (80, 60), 28, .04); cesped((-5, 5, .9, 9), [], 150, .08)
tablones(tex('wood_planks', 1.0, '1k', tint='#f6dcb4'), 2.0, .86, 6, .74, 0, .42); [box((.06, .06, .72), (x, y, .36), tex('wood_planks', 1.0, '1k')) for x in (-.9, .9) for y in (.08, .78)]
box((2.02, .012, .4), (0, -.015, .5), paint('mantel136', '#1f5f9a', .8, .05, 6, .1), bev=.002)
calco('INICIATIVA POPULAR', 1.5, .17, (0, -.0225, .56), '#fff6dc', 'sans')
z = .74
im = Image.open(words(1100, 1213, [('HOJA DE FIRMAS', .08, 'sans', .095, '#1d3557'), ('Nombre', .175, 'serifb', .042, None, .22), ('Cédula', .175, 'serifb', .042, None, .54), ('Firma', .175, 'serifb', .042, None, .83)], '#fffbf0', '#23201c')).convert('RGB'); d = ImageDraw.Draw(im); N = ['Ana', 'Luis', 'Carmen', 'Rafael', 'Yudelka', 'Pedro', 'Altagracia', 'José']; r = random.Random(5)
for i in range(11):
    y = 270 + i * 82; d.line((50, y, 1050, y), fill='#a9b6c0', width=4)
    if i < 8: d.text((70, y - 14), N[i], font=letra(66), fill=('#1c3f8e', '#23201c')[i % 3 == 1], anchor='ls'); d.line((480, y - 26, 710, y - 26), fill='#8a8f98', width=20); pts = [(800 + 22 * k + 16 * math.sin(k * 2.1 + i), y - 28 + 22 * math.cos(k * (1.9 + .1 * i))) for k in range(11)]; d.line(pts, fill=('#1c3f8e', '#23201c')[i % 3 == 1], width=6, joint='curve')
for x in (420, 760): d.line((x, 170, x, 270 + 10 * 82), fill='#a9b6c0', width=4)
fp = os.path.join(assets3d.PH, f'w{os.getpid()}-hoja136.png'); im.save(fp); box((.42, .46, .008), (-.36, .27, z + .072), wood('tab136', '#5a2c14', '#8a4e28', '#b0703c'), (R_(17), 0, R_(6)), .003); sheet(fp, .39, .43, (-.36, .268, z + .0775), (17, 0, 6), .003, .001); box((.36, .04, .11), (-.38, .43, z + .055), wood('tab136', '#5a2c14', '#8a4e28', '#b0703c'), (0, 0, R_(6)), .003); boli((-.08, .14, z + .004), 64, '#123a8a'); boli((-.03, .13, z + .004), 84, '#b3151d')
montón = [box((.23, .3, .0022), (.08 + r.uniform(-.004, .004), .5 + r.uniform(-.004, .004), z + .0011 + k * .0022), plain('pila136', '#f3ecda', .9), (0, 0, R_(-7 + r.uniform(-2, 2))), .0004) for k in range(26)]
sheet(words(900, 1180, [('PROYECTO', .33, 'sans', .115, '#1d3557'), ('DE LEY', .6, 'sans', .115, '#1d3557')], '#fffaf0', '#23201c', '#1d3557'), .228, .298, (.08, .5, z + .059), (0, 0, -7), .006)
b = cajamadera((.46, .34, z), -10, .34, .26, .16, [('FIRMAS', .5, .5)], '#e2c08c', False); leo((.46, .34, z + .182), .11, -20, (-.55, -.25))
model('painted_wooden_bench', (-2.6, 4.2, 0), 18, 1.0); palma((-3.6, 13, 0), 8, 1, 4, 3); palma((4.2, 16, 0), 9, 1, 9, -3); flamboyan((4.4, 12, 0), 4.6, 3.2, 1500, 3)
casita((-6.0, 24, 0), 14, wall='#e9b25a', roof='#cfd3d3')
fondo('qwantani_morning_puresky', .5, .75); sun(36, -42, 4.4, .6, (1, .88, .68)); area((-.8, -1.6, 1.8), (0, .3, .8), 1.4, 20, (1, .96, .9))
camera((-.02, -1.35, 1.3), (.0, .5, .8), 34, 5, (0, .3, .8)); EXP = 0
