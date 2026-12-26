from x_par import *
from x_c import guarda
mesa(False)
def carne(tit, sub, seed, bg):
    im = Image.open(words(1370, 864, [(tit, .13, 'serifb', .085, '#2b2118'), (sub, .24, 'serifi', .055, '#6a3a22')], bg, stain=7, seed=seed)).convert('RGB'); d = ImageDraw.Draw(im); d.rectangle((24, 24, 1346, 840), outline='#6a5a44', width=5); d.rectangle((70, 270, 400, 720), fill='#d8cba8', outline='#6a5a44', width=5)
    r = random.Random(seed)
    for k in range(5): y = 330 + k * 88; d.line((450, y + 30, 1290, y + 30), fill='#8a7a60', width=3); d.line([(460 + x * 6, y + 12 + 11 * math.sin(x * .9 + k) * r.uniform(.5, 1)) for x in range(int(r.uniform(60, 125)))], fill='#23355f', width=6)
    for q in range(10): d.arc((235 - q * 11, 495 - q * 16, 235 + q * 11, 495 + q * 16), 20 * q % 90, 300 + q * 5, fill='#4a3a4a', width=5)
    return guarda(im)
for t, s, k, b, x, y, z in (('CÉDULA PERSONAL', 'de identidad', 3, '#e9dcb8', -.17, -.02, 9), ('CARNÉ ELECTORAL', 'para votar', 8, '#d9dcc0', .07, -.13, -7)):
    sheet(carne(t, s, k, b), .235, .148, (x, y, .053), (38, 0, z), .006); box((.10, .03, .07), (x + .005, y + .055, .035), wood('taco'), (0, 0, math.radians(z)), .004)
lapiz((-.31, -.22, .004), 60)
