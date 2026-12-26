from x_par import *
from x_c import guarda
mesa(True)
book('CONSTITUCIÓN', (-.19, -.06, .02), 9, .19, .265, .032, '#12305a', '#e3b95c', ('de la República', 'Dominicana', '2024'))
sc = Image.open(words(700, 1500, [('Constitución', .16, 'serifb', .046, '#123a63'), ('27 de octubre de 2024', .215, 'serifi', .03, '#5a6b75')], '#fbf8f0')).convert('RGB'); d = ImageDraw.Draw(sc); d.rectangle((0, 0, 700, 130), fill='#123a63'); d.text((60, 34), 'juris.do', font=font('sans', 58), fill='white')
for k in range(4): y = 420 + k * 240; d.rounded_rectangle((50, y, 650, y + 200), 26, fill='#ffffff', outline='#d9dfe3', width=4); d.ellipse((85, y + 60, 165, y + 140), fill=('#f0c65a', '#2f7d46', '#c8553d', '#2a7fc0')[k]); [d.rounded_rectangle((205, y + 50 + j * 46, 205 + a, y + 74 + j * 46), 8, fill='#8b9aa5' if j else '#33434f') for j, a in enumerate((330, 390, 240))]
telefono((.085, -.10, .075), -8, guarda(sc), (48, 0), .85, 1.35); box((.07, .025, .10), (.09, -.035, .05), wood('taco', '#7a4a22', '#b07a44', '#d9a868'), bev=.004)
