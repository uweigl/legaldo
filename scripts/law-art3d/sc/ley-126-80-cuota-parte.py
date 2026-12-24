from x_a import *
from x_c import pon
def plano():
    im = Image.new('RGB', (2000, 1300), '#efe3c4'); d = ImageDraw.Draw(im); r = random.Random(2); F = letra
    X = (120, 520, 920, 1320, 1880); G = ('#9dbb62', '#b9cc78', '#86ab54', '#c7d28a')
    for i in range(4):
        for y0, y1, k in ((120, 560, 0), (700, 1160, 2)): d.polygon([(X[i] + 8, y0), (X[i + 1] - 8, y0), (X[i + 1] - 8, y1), (X[i] + 8, y1)], fill=G[(i + k) % 4], outline='#5a3a1c', width=6)
        for y in range(150, 540, 34): d.line((X[i] + 30, y, X[i + 1] - 30, y), fill='#6f9440', width=4)
        for y in range(730, 1140, 34): d.line((X[i] + 30, y, X[i + 1] - 30, y), fill='#6f9440', width=4)
    d.rectangle((60, 585, 1940, 675), fill='#3f8fb5', outline='#1f5470', width=6)
    for x in range(90, 1900, 120): d.arc((x, 610, x + 70, 650), 180, 360, fill='#dff0f2', width=6)
    d.rectangle((1328, 700, 1872, 940), fill='#d98a4a', outline='#7a2f14', width=8)
    d.text((1000, 628), 'CANAL', font=F(72), fill='#ffffff', anchor='mm')
    for x, y, s, c in ((720, 930, '100 tareas', '#2b2118'), (1600, 820, 'Cuota parte', '#ffffff')):
        w = d.textlength(s, font=F(104)); d.rectangle((x - w / 2 - 22, y - 66, x + w / 2 + 22, y + 66), fill='#efe3c4' if c != '#ffffff' else '#8a3414'); d.text((x, y), s, font=F(104), fill=c, anchor='mm')
    p = f'{PH}/planocanal{os.getpid()}.png'; im.save(p); return p
tabla(tex('raw_plank_wall', 1.2, '2k', tint='#e8cfa4'), 1.9, 1.05, .04, .62, 0, .76)
for a in (-1, 1):
    for b in (-1, 1): box((.07, .07, .74), (a * .85, .62 + b * .44, .35), tex('raw_plank_wall', 1, '1k', tint='#d8b888'))
ground(tex('brown_mud_leaves_01', 2.2, '2k', tint='#d8b48c'), (40, 30), 8, .05)
sheet(plano(), 1.12, .73, (-.18, .52, .7615), (0, 0, 3), .004)
pon('measuring_tape_01', (-.78, .32, .76), 30, 1.3); lapiz((.2, .24, .7635), 28); pon('stone_01', (-.7, .84, .76), 20, .5)
libros_ = book('LEY DE AGUAS', (.62, .74, .76), -8, .24, .3, .05, '#1f4f6a')
leo((.62, .74, .81), .15, -8, (-.4, -.3))
sign(['El canal se paga', 'con tierra'], .62, .28, (-.32, 1.02, .905), 4, '#f6f1e2', '#1f4f6a', 'serifb', '#2f6a3a', 0.42)
rice = ('#4f8a22', '#a8c84a'); cesped((-9, -.9, 3, 16), [], 60, .34, 4, rice, .06); cesped((.9, 9, 3, 16), [], 60, .34, 5, rice, .06)
t = NT('canal'); t.set(Base_Color=srgb('#5f9fa0'), Roughness=.06); q = t.noise(t.map((3.5, 1.2, 1)), 1.6, 7, .6, .8); t.bump(q, .3, .05); mesh('canal', [(-.62, 2.6, .07), (.62, 2.6, .07), (.62, 40, .07), (-.62, 40, .07)], [(0, 1, 2, 3)], t.mat)
cc = tex('concrete_wall_006', 1.8, '1k')
for s in (-1, 1): box((.16, 38, .3), (s * .7, 21.5, .06), cc, bev=.02)
palma((-6, 17, 0), 9, 1, 4, -10); palma((6, 19, 0), 9, 1, 8, 10); mountains(400, 80, 3)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .8); sun(38, -46, 4.4, .6, (1, .88, .7))
camera((.03, -1.0, 1.78), (.03, .85, .78), 32, 5, (.1, .6, .85)); EXP = .1
