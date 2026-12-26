from x_par import *
from x_c import guarda
mesa(False)
im = Image.open(words(1500, 1050, [('PLANO DE LA PARCELA', .08, 'serifb', .055, '#4a2f1a'), ('1920', .155, 'serifi', .05, '#4a2f1a')], '#e6d6ae', stain=9)).convert('RGB'); d = ImageDraw.Draw(im); q = [(300, 330), (1020, 260), (1230, 560), (1090, 900), (520, 940), (240, 690)]; d.line(q + [q[0]], fill='#5a2a14', width=9)
[d.ellipse((x - 14, y - 14, x + 14, y + 14), fill='#a3261c') for x, y in q]; d.line([(60, 480 + 30 * math.sin(x / 2)) if x == 0 else (60 + x * 48, 640 + 60 * math.sin(x / 4) + x * 3) for x in range(29)], fill='#4f7f94', width=14)
for k in range(26): x, y = 380 + (k * 137) % 640, 400 + (k * 211) % 440; d.arc((x, y, x + 34, y + 30), 180, 360, fill='#6a7a3a', width=5)
sheet(guarda(im), .46, .322, (-.09, -.10, .002), (0, 0, 5), .012); model('seadogs_compass', (.11, -.18, .003), 30, 1.15); lapiz((-.02, -.2, .006), 24, '#7a1f18'); box((.3, .022, .004), (-.17, -.235, .006), wood('regla', '#8a5a2c', '#b98a4c', '#e0b878'), (0, 0, .16), .001)
