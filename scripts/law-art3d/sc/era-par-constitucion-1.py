from x_par import *
from x_c import guarda
mesa(False)
im = Image.open(words(1000, 1400, [('CONSTITUCIÓN', .09, 'serifb', .082, '#2b2118'), ('San Cristóbal', .165, 'serifi', .055, '#2b2118'), ('6 de noviembre de 1844', .215, 'serifi', .05, '#2b2118')], '#eadcb6', stain=10)).convert('RGB'); d = ImageDraw.Draw(im); r = random.Random(6); d.line((380, 370, 620, 370), fill='#2b2118', width=5)
for k in range(24):
    y = 430 + k * 36; x = 100
    while x < 880 and not (k % 6 == 5 and x > 460): w = r.uniform(24, 90); d.line([(x + i * 4, y + 6 + 7 * math.sin(i * 1.2 + r.random())) for i in range(max(2, int(w / 4)))], fill='#3a2c22', width=3); x += w + 13
sheet(guarda(im), .275, .385, (-.09, -.10, .002), (0, 0, 6), .02); vela((-.33, .06, 0), .13); quill((.10, -.19, .004), 34, 25)
lathe([(0, 0), (.024, 0), (.027, .004), (.027, .028), (.012, .036), (.012, .046), (.014, .048), (.009, .048), (.009, .03), (0, .03)], (.20, -.10, 0), vidrio('tintero', '#26304a', .05), 48); lathe([(0, .003), (.0245, .003), (.0245, .022), (0, .022)], (.20, -.10, 0), plain('tinta', '#0b0e1c', .1), 32)
