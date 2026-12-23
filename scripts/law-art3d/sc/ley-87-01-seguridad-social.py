from x_d import *
box((2.2, .7, .035), (0, .05, -.018), tex('terrazzo_tiles' if 0 else 'marble_01', 1.4, '2k', rough=.22), bev=.006); box((2.2, .02, .3), (0, -.29, -.19), paint('mostrador', '#2f8f7a', .5), bev=.003)
# shelves of medicine behind
r = random.Random(3); est = paint('estante', '#f4f1e8', .5, .15); C = ['#f4f4f0', '#e9eef5', '#d9e8e2', '#f5e7d6', '#3f7fb5', '#d9534f', '#58a55c', '#f0c04c', '#8e6bb0', '#ffffff', '#f6f6f6']
for z in range(5): box((3.6, .3, .025), (0, 1.75, -.45 + z * .34), est)
for x in (-1.8, -.6, .6, 1.8): box((.03, .32, 1.8), (x, 1.75, .25), est)
box((3.7, .02, 2.2), (0, 1.92, .3), est, bev=0)
for z in range(5):
    x = -1.76
    while x < 1.72:
        w = r.uniform(.045, .11); h = r.uniform(.07, .2)
        if r.random() < .28: frasco((x + w / 2, 1.68 + r.uniform(0, .05), -.437 + z * .34), h * .9, min(.032, w * .4), r.choice(('#7a3a0c', '#e8e8e0', '#2f6b8f')), None, seed=int(x * 99))
        else:
            c = r.choice(C); n = r.randint(1, 3)
            for q in range(n): 
                if (q + 1) * h * .6 < .3: box((w * .94, .08, h * .58), (x + w / 2, 1.68, -.437 + z * .34 + h * .3 + q * h * .6), plain('med' + c, c, .5), (0, 0, r.uniform(-.06, .06)), .002)
        x += w + r.uniform(.004, .03)
sign('FARMACIA', .8, .17, (-.55, 1.56, .19), 0, '#0f7a55', '#ffffff', 'sans', '#ffffff', .62, '#0b5a3f')
# the card, the prescription, the medicine
from PIL import Image, ImageDraw
p = words(1012, 638, [('SEGURO DE SALUD', .17, 'sans', .1, '#ffffff', .5), ('CARNET DEL AFILIADO', .4, 'sans', .058, '#0d4f7a', .34), ('Titular y familia', .54, 'serifi', .075, '#20303c', .33), ('~', .72, 'x', .03, '#6b8797', .36, 2)], '#eaf3f6', '#ffffff'); im = Image.open(p); d = ImageDraw.Draw(im)
q = words(1012, 200, [('SEGURO DE SALUD', .52, 'sans', .36, '#ffffff')], '#12766a'); im.paste(Image.open(q), (0, 0)); d.rounded_rectangle((730, 260, 950, 540), 18, fill='#cfe0e4', outline='#12766a', width=5); d.ellipse((800, 300, 880, 390), fill='#7fa9ad'); d.pieslice((760, 405, 920, 640), 180, 360, fill='#7fa9ad'); d.rectangle((730, 541, 950, 640), fill='#eaf3f6'); im.save(p)
o = sheet(p, .135, .085, (-.155, -.16, .003), (0, 0, 12), .0, .0012, .25)
sheet(words(1000, 1400, [('RECETA', .1, 'serifb', .062, '#0d5a4c'), ('Rx', .24, 'serifi', .08, '#0d5a4c', .16), ('una tableta', .33, 'serifi', .042, '#1b2f78', .45), ('cada mañana', .4, 'serifi', .042, '#1b2f78', .45), ('con el desayuno', .47, 'serifi', .042, '#1b2f78', .48), ('~', .62, 'x', .012, '#9aa', .5, 5), ('Firma y sello', .88, 'serif', .024, None, .7)], '#faf8f0', '#22303c'), .17, .238, (.03, -.04, .0015), (0, 0, -7), .02)
frasco((.2, -.1, 0), .115, .029, '#8a430f', ('TABLETAS', '1 al día'), seed=4); frasco((.275, -.03, 0), .09, .025, '#8a430f', ('JARABE', 'para la tos'), '#d9534f', seed=9)
# blister of tablets
al = plain('alum', '#c9ccd0', .28, 1)
def blister():
    box((.095, .045, .0006), (0, 0, .001), al, bev=0)
    for i in range(5):
        for j in range(2): ball(.0062, (-.036 + .018 * i, -.011 + .022 * j, .0014), plain('pastilla', '#f6f4ee' if (i + j) % 4 else '#e9a1a0', .25, Coat_Weight=1), (1, 1, .55), sub=3)
grp('blister', blister, (.14, -.2, 0), 24)
# blood-pressure gauge
def tensio():
    n = plain('manguito', '#23364f', .8); cojin(.24, .13, .045, tela('manguito', '#27415f', 1), (0, 0, 0), 0, .2, .004, 9, 3)
    tubo([(.1, -.03, .03), (.16, -.08, .01), (.1, -.15, .006), (.0, -.13, .006), (-.03, -.1, .012)], .004, plain('goma-n', '#17191c', .5)); lathe([(0, 0), (.028, 0), (.031, .004), (.031, .016), (.029, .019), (.027, .017)], (-.05, -.1, .001), plain('cromo', '#d8dadd', .15, 1), 48)
    im = words(500, 500, [('mmHg', .68, 'sans', .07)], '#ffffff', '#222222'); I = Image.open(im); dd = ImageDraw.Draw(I)
    for k in range(31): a = math.radians(130 + k * 280 / 30); q = 190 if k % 5 else 170; dd.line((250 + q * math.cos(a), 250 + q * math.sin(a), 250 + 215 * math.cos(a), 250 + 215 * math.sin(a)), fill='#222222', width=5 if k % 5 == 0 else 3)
    dd.line((250, 250, 160, 130), fill='#c0392b', width=8); I.save(im); c = sheet(im, .053, .053, (-.05, -.1, .0168), rough=.3, n=2)
grp('tensio', tensio, (-.36, .12, 0), -16)
leo((.27, .22, 0), .105, -38, (-.4, -.45))
box((.5, .012, .5), (-.75, 1.55, .5), plain('cruz-f', '#0f7a55', .4), bev=0) if 0 else None
ojo('hospital_room', .3, .75, .8); area((-1.1, -.6, 1.3), (0, 0, .05), .8, 13, (1, .95, .88)); area((0, 1.0, 1.7), (0, 1.8, .2), 1.2, 22, (1, .98, .94))
camera((.02, -1.02, .46), (.0, .05, .145), 42, 2.8, (.03, 0, .06)); EXP = .25
