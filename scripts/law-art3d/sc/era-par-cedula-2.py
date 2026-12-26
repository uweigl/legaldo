from x_par import *
from x_c import guarda
mesa(True)
W, H = 1370, 864; im = Image.open(words(W, H, [('REPÚBLICA DOMINICANA', .1, 'serifb', .07, '#173a63'), ('CÉDULA DE IDENTIDAD Y ELECTORAL', .2, 'sans', .052, '#a3261c')], '#e6f0f1')).convert('RGB'); d = ImageDraw.Draw(im)
for k in range(30): d.line([(x, 250 + k * 22 + 14 * math.sin(x / 80 + k * .5)) for x in range(0, W, 14)], fill='#cfe2e2', width=3)
d.rounded_rectangle((980, 260, 1290, 680), 20, fill='#f7f8f6', outline='#8aa3ad', width=5)
for q in range(11): d.arc((1135 - q * 12, 470 - q * 16, 1135 + q * 12, 470 + q * 16), 25 * q % 90, 310 + q * 4, fill='#2b3a4a', width=6)
d.rounded_rectangle((90, 300, 300, 470), 24, fill='#d9b45a', outline='#8a6a2a', width=6); [d.line((90, 300 + y, 300, 300 + y), fill='#8a6a2a', width=5) for y in (57, 113)]; [d.line((x, 300, x, 470), fill='#8a6a2a', width=5) for x in (160, 230)]
for y, a in ((540, 520), (610, 700), (680, 430)): d.rounded_rectangle((90, y, 90 + a, y + 34), 8, fill='#33434f')
d.rectangle((0, H - 84, W, H), fill='#173a63')
box((.334, .2135, .004), (-.05, -.075, .076), plain('tarjeta', '#f2f6f6', .25), (math.radians(38), 0, 0), .002); sheet(guarda(im), .328, .207, (-.05, -.0767, .0782), (38, 0, 0), rough=.22)
box((.12, .03, .09), (-.05, -.005, .045), wood('taco', '#7a4a22', '#b07a44', '#d9a868'), bev=.004)
