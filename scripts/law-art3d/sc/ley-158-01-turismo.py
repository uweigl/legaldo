from x_c import *
fondo('kloofendal_48d_partly_cloudy_puresky', .62, .85); sun(38, -62, 4.2, .6, (1, .9, .74))
playa('#fff4e0', 8, 90, 34); mar(9.5, -.16)
tumbona((-.75, .1, 0), 152, None, 40); tumbona((.95, .55, 0), 160, None, 34); palapa((.12, 1.35, 0), 2.25, 1.5)
wd = tex('wood_planks', .9, '1k', tint='#f0d8b4'); lathe([(0, .4), (.24, .4), (.24, .44), (0, .44)], (.1, -.05, 0), wd, 40); [lathe([(.022, 0), (.022, .4)], (.1 + .15 * math.cos(a), -.05 + .15 * math.sin(a), 0), wd, 12) for a in (.4, 2.5, 4.6)]
coco((.2, -.1, .44), 1); leo((.02, -.02, .44), .105, 6, (.15, 0)); pon('fishermans_hat', (.95, .1, .38), 30) if False else None
palma((-4.6, 10.5, -.1), 7, 1, 3, 9); palma((5.4, 9.5, -.1), 6.5, 1, 6, -10); palma((8.5, 14, -.1), 9, 1, 8, -4)
def bung(): casita((0, 0, 0), 0, 5, 4, 2.6, '#f3efe4', '#ffffff', '#5fa9a4', 1.6, '#d9c09a', door='#5fa9a4')
grp(bung, (-9.5, 12, .1), 48); platano((-6.5, 9, 0), 1.2, 4)
camera((-.02, -2.35, .98), (.08, .4, .74), 34, 4, (.05, -.05, .6)); EXP = .1
