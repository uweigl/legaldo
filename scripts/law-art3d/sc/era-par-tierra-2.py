from x_par import *
from x_c import guarda
mesa(True)
W, H = 1600, 1100; im = Image.new('RGB', (W, H), '#dfe9d6'); d = ImageDraw.Draw(im); r = random.Random(5)
for i in range(6):
    for j in range(4): x, y = i * 280 - 40 + j * 24, j * 280 + i * 10; d.polygon([(x + 12, y + 12), (x + 262, y + 22), (x + 280, y + 262), (x + 30, y + 256)], fill=r.choice(['#b7d39a', '#c9dfae', '#a3c78a', '#d8e3b8']), outline='#ffffff')
d.line([(0, 640), (500, 590), (1000, 650), (1600, 580)], fill='#f6f1e2', width=44); q = [(540, 260), (980, 230), (1060, 560), (560, 590)]; d.polygon(q, fill='#f0c65a'); d.line(q + [q[0]], fill='#a35a10', width=14); [d.ellipse((x - 18, y - 18, x + 18, y + 18), fill='#ffffff', outline='#a35a10', width=7) for x, y in q]
d.rectangle((0, 0, W, 120), fill='#123a63'); d.text((50, 26), 'SU PARCELA', font=font('sans', 66), fill='white'); d.rounded_rectangle((60, 800, 900, 1040), 28, fill='#ffffff'); d.text((100, 822), 'Certificado de título', font=font('serifb', 66), fill='#123a63'); d.text((100, 930), 'Dueño inscrito', font=font('sans', 54), fill='#2f7d46'); d.line((640, 965, 670, 995, 730, 925), fill='#2f7d46', width=14)
def tablet():
    box((.40, .28, .009), (0, 0, .0045), plain('tab', '#17191c', .2, .5), bev=.004); sheet(guarda(im), .375, .258, (0, 0, .0095), rough=.08, thick=.0001, glow=.9, n=2)
grupo(tablet, (-.06, -.09, .09), 3, 1, (42, 0)); box((.12, .03, .10), (-.06, .01, .05), wood('taco', '#7a4a22', '#b07a44', '#d9a868'), bev=.004)
