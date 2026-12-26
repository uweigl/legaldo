from x_par import *
from x_c import guarda
mesa(False)
def pag(seed, tit):
    im = Image.open(words(800, 1100, [(tit, .07, 'serifb', .06, '#2b2118')], '#eadfbf', stain=6, seed=seed)).convert('RGB'); d = ImageDraw.Draw(im); r = random.Random(seed)
    for k in range(15):
        y = 175 + k * 58; d.line((60, y + 24, 740, y + 24), fill='#b9a884', width=2); x = 70
        while x < 700 and not (k in (6, 14) and x > 380):
            w = r.uniform(30, 100); d.line([(x + i * 4, y + 8 + 11 * math.sin(i * 1.1 + r.random()) * r.uniform(.4, 1.1)) for i in range(int(w / 4))], fill='#2a2f52', width=4); x += w + 16
    return guarda(im)
abierto((-.07, -.07, 0), 4, pag(2, 'NACIMIENTOS'), pag(9, 'Año 1944'), .205, .285, .026, '#3a1a12')
model('ink_bottle', (.0, 0, -9)) if False else lathe([(0, 0), (.026, 0), (.028, .004), (.028, .03), (.012, .038), (.012, .048), (.015, .05), (.009, .05), (.009, .034), (0, .034)], (.215, -.15, 0), vidrio('tintero', '#26304a', .05), 48); lathe([(0, .003), (.0255, .003), (.0255, .024), (0, .024)], (.215, -.15, 0), plain('tinta', '#0b0e1c', .1), 32)
quill((.10, -.17, .03), 38, 35)
