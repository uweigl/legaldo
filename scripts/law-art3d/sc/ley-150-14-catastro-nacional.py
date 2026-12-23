from x_a import *
# the Catastro's desk: a drawer of cards, one per property, and three little painted houses, each with its number
tablones(tex('wood_table_001', 1.4, '2k', tint='#ffe2bd'), 3, 1.5, 7, y=.25)
pared_tablas('#8fc0b4', 5, 2.6, 1.15, -.7)
cj = wood('cajon-cat', '#5a3118', '#94582c', '#c08548', .35, 0, 1.4)
def cajon_():
    box((.34, .4, .012), (0, 0, .006), cj); [box((.012, .4, .12), (s * .164, 0, .06), cj) for s in (-1, 1)]; box((.34, .012, .12), (0, .194, .06), cj); box((.36, .014, .13), (0, -.2, .065), cj)
    la = plain('laton-cat', '#c39a45', .28, 1); box((.13, .004, .05), (0, -.2085, .085), la, bev=.001); sheet(words(780, 300, [('CATASTRO', .5, 'serifb', .4, '#1d3557')], '#f8f0da'), .115, .04, (0, -.2112, .085), (90, 0, 0), thick=.0003)
    ball(.011, (0, -.217, .035), la)
    r = random.Random(8); C = ['#f5ecd4', '#efe2c0', '#f8f3e4', '#e9dcc0']; T = ['#c8432f', '#2f7f74', '#e0a92e', '#2f5f9a']
    for i in range(44):
        y = -.17 + i * .0082; h = .125 + r.uniform(-.003, .003); a = R_(-9 + r.uniform(-2, 2)); box((.3, .0011, h), (r.uniform(-.004, .004), y, .012 + h / 2), plain('fch' + C[i % 4], C[i % 4], .85), (a, 0, 0), 0)
        if i % 5 == 1: k = (i // 5) % 4; box((.055, .0016, .02), (-.11 + .073 * k, y + .0105, .012 + h + .007), plain('tab' + T[k], T[k], .6), (a, 0, 0), .0005)
grupo(cajon_, (.5, .24, 0), -16)
# the card on the table: a plan of the plot and the house
p = words(1500, 1000, [('FICHA CATASTRAL', .1, 'serifb', .085, '#1d3557')], '#fbf6e6', '#22304f', '#8a7a55'); im = Image.open(p); d = ImageDraw.Draw(im)
d.polygon([(130, 260), (690, 230), (740, 820), (110, 860)], fill='#d5e2b4', outline='#4e6a34'); d.line([(130, 260), (690, 230), (740, 820), (110, 860), (130, 260)], fill='#4e6a34', width=9)
d.rectangle((270, 380, 560, 640), fill='#e79a78', outline='#7a3a22', width=8); d.line((270, 510, 560, 510), fill='#7a3a22', width=6)
for i, (a, b) in enumerate((('Terreno', '412 m²'), ('Mejora', 'casa'), ('Uso', 'vivienda'), ('Valor', 'RD$'))): d.text((830, 310 + i * 150), a, font=font('sans', 58), fill='#22304f', anchor='lm'); d.text((1120, 310 + i * 150), b, font=letra(84), fill='#1f4fa0', anchor='lm'); d.line((1110, 350 + i * 150, 1410, 350 + i * 150), fill='#b7a67c', width=4)
im.save(p); sheet(p, .3, .2, (-.12, -.2, .002), (0, 0, 7), .01, .001); lapiz((.085, -.23, .006), 70, '#d6402c')
# three model houses with numbered flags
for (x, y, a, w, dr, n) in ((-.56, .1, 22, '#f0b64a', '#2f7f74', '01'), (-.34, .22, 12, '#e98467', '#f3ead2', '02'), (-.13, .33, 4, '#5fb0c4', '#c8432f', '03')):
    e = casita((x, y, .0), a, 5, 4, 2.7, w, '#fbf5e6', '#fbf5e6', 1.4, '#f6f8f8', 2, dr); e.scale = [.034] * 3; [o.data.materials.__setitem__(0, plain('techo', '#b4452f', .55)) for o in e.children if o.name.startswith('zinc')]
    cyl(.0016, .15, (x + .105, y - .1, 0), plain('asta', '#7a5230', .5)); box((.05, .0014, .032), (x + .131, y - .1, .133), plain('bandera', '#fffaf0', .7), bev=.0004); sheet(words(500, 320, [(n, .5, 'sans', .72, '#c8322a')], '#fffaf0'), .049, .031, (x + .131, y - .1012, .133), (90, 0, 0), thick=.0002)
leo((.175, .04, 0), .1, -8, (-.45, -.1))
fondo('sunny_rose_garden', .5, .8); sun(42, -34, 3.6, 1.5, (1, .88, .7)); area((1.4, -1.6, 1.5), (0, .1, .1), 1.2, 16, (1, .93, .84))
camera((.02, -1.42, .52), (.0, .12, .115), 41, 5, (.05, .0, .13)); EXP = .15
