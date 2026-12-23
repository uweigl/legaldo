from x_d import *
box((1.9, .8, .04), (0, .08, -.02), tex('wood_table_001', 1.0, '2k', tint='#ffe0b8'), bev=.008)
wl = tex('plastered_wall_03', 2.4, '2k', tint='#a9d6cf'); box((5, .1, 3), (0, 2.6, .55), wl, bev=0); box((5, .12, .95), (0, 2.59, -.45), paint('zocalo', '#2f7f86', .5, .3), bev=.004); box((5, 5, .04), (0, .6, -.95), tex('floor_tiles_02', 1.8, '2k'), bev=0)
wd = tex('rough_wood', .6, '1k'); piz = words(1800, 900, [('MESA ELECTORAL', .3, 'sans', .13, '#eef2e6'), ('Su voto es secreto', .62, 'serifi', .13, '#f4e3a0')], '#24493c'); 
from PIL import Image, ImageDraw, ImageFilter
im = Image.open(piz); r = random.Random(2)
for k in range(40): x, y = r.uniform(0, 1800), r.uniform(0, 900); o = Image.new('L', im.size, 0); ImageDraw.Draw(o).line((x, y, x + r.uniform(-300, 300), y + r.uniform(-60, 60)), fill=26, width=60); im.paste('#dfe8dc', mask=o.filter(ImageFilter.GaussianBlur(24)))
im.save(piz); sheet(piz, 2.0, 1.0, (.35, 2.53, .55), (90, 0, 0), rough=.9); [box((2.1, .04, .05), (.35, 2.52, .55 + s * .52), wd) for s in (-1, 1)]; [box((.05, .04, 1.09), (.35 + s * 1.02, 2.52, .55), wd) for s in (-1, 1)]
for x, y, q in ((-1.0, 1.5, 12), (.15, 1.7, -8), (1.15, 1.45, 5)): model('SchoolDesk_01', (x, y, -.93), 180 + q); model('SchoolChair_01', (x + .05, y + .45, -.93), q)
# cardboard ballot box with its slot, half-swallowed ballot
ct = carton(); W, Dd, H = .34, .28, .4
def urna():
    s = .006
    for q in (-1, 1): box((W, s, H), (0, q * Dd / 2, H / 2), ct, bev=.002); box((s, Dd, H), (q * W / 2, 0, H / 2), ct, bev=.002)
    for q in (-1, 1): box((W + .004, Dd / 2 - .009, s), (0, q * (Dd / 4 + .0045), H), ct, bev=.002)
    for q in (-1, 1): box((W / 2 - .11, .02, s), (q * (W / 4 + .055), 0, H), ct, bev=.001)
    for q in (-1, 1): box((W + .004, .012, .05), (0, q * (Dd / 2 + .0), H - .022), ct, bev=.002)
    sheet(words(1200, 700, [('VOTO', .5, 'sans', .56, '#ffffff')], '#1d4f8c', '#ffffff', '#ffffff'), .25, .146, (0, -Dd / 2 - .0036, .2), (90, 0, 0), thick=.0003)
    box((.05, .0008, .1), (.1, -Dd / 2 - .0036, H - .04), plain('cinta-emb', '#c9a878', .2, Coat_Weight=.6), bev=0)
    sheet(words(700, 1000, [('BOLETA', .12, 'sans', .09), ('~', .3, 'x', .03, '#888', .5, 6)], '#fbfaf4'), .16, .2, (0, 0, H + .06), (84, 0, 3), .01)
grp('urna', urna, (-.24, .14, 0), 13, .86)
# folded ballots, pencils, ink
bp = words(700, 900, [('BOLETA', .1, 'sans', .07, '#1d4f8c')] + [('~', .24 + .19 * i, 'x', .02, '#777', .62, 2) for i in range(4)], '#fdfcf6'); im = Image.open(bp); d = ImageDraw.Draw(im)
for i in range(4): d.rectangle((90, 190 + 171 * i, 190, 290 + 171 * i), outline='#222', width=6)
d.line((95, 365, 185, 460), fill='#1b2f78', width=12); d.line((185, 362, 96, 462), fill='#1b2f78', width=12); im.save(bp)
for k in range(9): sheet(bp, .15, .193, (.17 + r.uniform(-.004, .004), -.1 + r.uniform(-.004, .004), .001 + k * .0014), (0, 0, -11 + r.uniform(-2.5, 2.5)), .008 + .003 * k)
boli((.17, -.06, .017), -48)
model('stationery_supplies', (0, 0, -9))
def lapices():
    lathe([(0, .002), (.036, .002), (.038, 0), (.04, .1), (.0415, .101), (.0385, .101), (.036, .004), (0, .004)], (0, 0, 0), plain('vaso-l', '#d9763a', .4), 48); q = random.Random(4)
    for k in range(6):
        c = ('#e0b02c', '#2f6f4f', '#c23b32', '#e0b02c', '#23508c', '#e0b02c')[k]; a = k * 1.05; lathe([(.0036, 0), (.0036, .165), (.0006, .182), (0, .183)], (.012 * math.cos(a), .012 * math.sin(a), .006), plain('lap' + c, c, .4), 6, (.17 * math.sin(a) * -1, .17 * math.cos(a), 0))
grp('lapices', lapices, (.4, .06, 0))
leo((.2, .22, 0), .118, -38, (-.4, .2))
ojo('school_quad', .4, .55, .8); area((2.0, .3, 1.5), (0, .3, .1), 1.1, 60, (1, .9, .74)); area((-1.6, -1.2, 1.2), (0, 0, .1), 1.2, 9, (.85, .93, 1)); area((1.5, 1.2, 1.6), (-.6, 2.6, .5), .8, 26, (1, .9, .75))
camera((.14, -1.3, .5), (.02, .1, .2), 42, 2.8, (-.05, -.02, .2)); EXP = .4
