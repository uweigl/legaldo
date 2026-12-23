from x_b import *
# the sea wall at golden hour: letters that crossed the sea, two rings, the travelled suitcase; a ship far out
cw = tex('coral_fort_wall_01', 1.5, '2k', tint='#ffeccf'); box((9, .5, .7), (0, .1, -.4), cw, bev=.02); box((9, .58, .09), (0, .1, -.045), tex('concrete_wall_008', 1.1, '2k', tint='#fff0da'), bev=.014)
v = pick('vintage_suitcase', 'suitcase_02', (.44, .2, 0), 160, .55); print('ST', size(v))
def carta(x, y, r, t, z=0, seed=1):
    from PIL import Image, ImageDraw
    p = words(1100, 780, [('CORREO AÉREO', .16, 'sans', .1, '#1f4c9a', .3), (t, .5, 'serifi', .13, '#2b2622', .52), ('~', .66, 'x', .028, '#2b2622', .5, 3)], '#faf5e6', stain=4, seed=seed); im = Image.open(p); d = ImageDraw.Draw(im); W, H = im.size
    for k in range(0, W + H, 84):
        c = ('#c8392e', '#2a5aa8')[k // 84 % 2]
        for y0 in (0, H - 30): d.polygon([(k, y0), (k + 46, y0), (k + 30, y0 + 30), (k - 16, y0 + 30)], fill=c)
        for x0 in (0, W - 30): d.polygon([(x0, k), (x0 + 30, k + 16), (x0 + 30, k + 62), (x0, k + 46)], fill=c)
    d.rectangle((880, 70, 1030, 260), fill='#f0e2b8', outline='#ffffff', width=10); d.rectangle((900, 90, 1010, 240), fill='#3f93a8'); d.ellipse((935, 110, 975, 150), fill='#f6d06a'); d.polygon([(900, 240), (940, 180), (975, 215), (1010, 190), (1010, 240)], fill='#2f6a3a'); d.arc((760, 60, 900, 200), 0, 360, fill='#4a4440', width=5); [d.arc((840, 80 + q * 28, 960, 130 + q * 28), 200, 340, fill='#4a4440', width=4) for q in range(4)]; im.save(p); return sheet(p, .235, .167, (x, y, z), (0, 0, r), .02)
carta(-.17, -.06, 24, 'Santo Domingo', .003, 2); carta(-.02, -.07, -9, 'La Romana', .0075, 5)
s = tex('rough_linen', .1, '1k', tint='#e2584a'); anillo((-.03, -.125, .0135), R=.0145); anillo((.0, -.113, .016), (14, 6, 0), .0135)
model('lambis_shell', (-.41, .1, 0), 40, 1.35)
leo((.17, .12, 0), .083, -30, (-.55, -.5))
# promenade, sea, palms, ship
agua((1600, 1600), 830, -4, '#0f6c80', .3, .55, .25); cr = pick('coast_rocks_05', '', (0, 0, -90)) if False else None
for i, (x, y, s_) in enumerate(((-2.6, 7, 1.2), (.4, 7.4, 1.0), (3.4, 6.6, 1.3), (-5.2, 8, 1.5))): pick('rock_moss_set_01', 'rock0%d' % (i + 1), (x, y, -4.6), i * 80, s_)
palma((-3.0, 5.2, -4), 7.4, 1, 3, 9); palma((3.9, 7.5, -4), 7.6, 1, 5, -8)
with grp((-40, 330, -4), 8): g_ = plain('casco2', '#26384a', .5); perfil([(-42, 0), (-46, 9), (44, 7), (42, 0)], 14, (0, 0, 0), g_, bev=.4); perfil([(26, 7), (26, 22), (38, 22), (39, 7)], 12, (0, 0, 0), plain('puente', '#f2efe6', .5), bev=.4); r = random.Random(6); [box((9, 11, 4 + 3 * r.random() * 2), (-34 + k * 9.6, 0, 10), plain('ct' + c, c, .6)) for k, c in enumerate(('#b5422c', '#2c6e9e', '#d8932a', '#3f8a5c', '#b5422c', '#e4e0d4'))]
hd('qwantani_sunset_puresky', .5, .6); sun(11, -52, 5, .8, (1, .68, .4)); area((-1.2, -1.6, 1.2), (0, 0, .1), 1.2, 13, (1, .88, .76))
camera((-.02, -1.14, .42), (.04, .1, .145), 38, 4, (0, -.05, .06)); EXP = .3
