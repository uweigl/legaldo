from x_par import *
from x_c import guarda
from x_d import laptop
mesa(True)
W, H = 1600, 1000; im = Image.new('RGB', (W, H), '#dfe8ee'); d = ImageDraw.Draw(im); d.rectangle((0, 0, W, 110), fill='#123a63'); d.text((50, 22), 'REGISTRO CIVIL', font=font('sans', 62), fill='white'); d.rounded_rectangle((330, 160, 1270, 1040), 16, fill='#ffffff'); t = 'Acta de nacimiento'; F = font('serifb', 74); d.text((800 - d.textlength(t, font=F) / 2, 200), t, font=F, fill='#123a63')
for k, (a, b) in enumerate(((230, 470), (190, 560), (260, 380), (210, 500), (180, 430))): y = 350 + k * 78; d.rounded_rectangle((400, y, 400 + a, y + 26), 8, fill='#9fb0bd'); d.rounded_rectangle((700, y, 700 + b - 40, y + 26), 8, fill='#33434f')
r = random.Random(4); [d.rectangle((1050 + i * 14, 770 + j * 14, 1063 + i * 14, 783 + j * 14), fill='#17212b') for i in range(11) for j in range(11) if r.random() < .52 or (i < 3 and j < 3) or (i > 7 and j < 3) or (i < 3 and j > 7)]; d.rounded_rectangle((400, 800, 860, 900), 26, fill='#2f7d46'); d.text((470, 815), 'Descargar', font=font('sans', 58), fill='white')
laptop((-.08, -.10, 0), 5, guarda(im), .8, 112); taza((-.36, -.02, 0), 30, '#f3efe6', True, 1)
