from x_c import *
im = Image.new('RGB', (2400, 1100), '#f2a43a'); d = ImageDraw.Draw(im)
for i in range(14): c = ('#f6b84c', '#ee8a34')[i % 2]; a0, a1 = math.pi * (1 + i / 14), math.pi * (1 + (i + 1) / 14); d.polygon([(1500, 760), (1500 + 2600 * math.cos(a0), 760 + 2600 * math.sin(a0)), (1500 + 2600 * math.cos(a1), 760 + 2600 * math.sin(a1))], fill=c)
d.ellipse((1230, 490, 1770, 1030), fill='#f7dc6a'); d.polygon([(0, 720), (420, 480), (800, 690), (1150, 560), (1650, 760), (2050, 600), (2400, 740), (2400, 1100), (0, 1100)], fill='#2f8f5a'); d.polygon([(0, 860), (500, 760), (1200, 880), (1900, 780), (2400, 880), (2400, 1100), (0, 1100)], fill='#1f6fa0')
for k in range(5): d.line([(x, 930 + k * 38 + 14 * math.sin(x / 90 + k)) for x in range(0, 2400, 30)], fill='#7cc3dd', width=9)
def pal(x, y, s):
    d.line([(x, y), (x + s * .12, y - s * .5), (x + s * .1, y - s)], fill='#5a3418', width=int(s * .07), joint='curve')
    for a in (-3.1, -2.6, -2.1, -1.5, -.9, -.4, .05): d.line([(x + s * .1, y - s), (x + s * .1 + math.cos(a) * s * .3, y - s + math.sin(a) * s * .3), (x + s * .1 + math.cos(a) * s * .55, y - s + math.sin(a) * s * .2 + s * .1)], fill='#14523a', width=int(s * .075), joint='curve')
pal(330, 900, 560); pal(2080, 900, 640); pal(1960, 930, 420)
t = Image.open(words(1500, 330, [('JUVENTUD', .52, 'sans', .8, '#ffffff')], '#000000')).convert('L'); sh = Image.new('L', im.size, 0); sh.paste(t, (480, 300)); im.paste('#7a1f3a', (14, 14), sh); im.paste('#fff6e0', (0, 0), sh)
mw = 7.2; o = sheet(guarda(im), mw, mw * 1100 / 2400, (.2, 4.6, 1.42), (90, 0, 0), n=2, rough=.85); nt = o.data.materials[0].node_tree; box((14, .2, 3.4), (.2, 4.72, 1.68), tex('concrete_block_wall', 2, '1k', tint='#f4ead4'), bev=0)
piso('concrete_floor_painted', 0, 2.4, '#9fd0c4', 20, 16, 2); box((20, .06, .004), (0, 2.6, .002), paint('lin', '#f4f1ea', .8, .6, 6), (0, 0, .06), 0)
st = tex('brushed_concrete', 1.4, '2k', tint='#fff2df'); box((3.4, .5, .42), (0, .25, .21), st, bev=.012); box((3.4, .5, .22), (0, -.22, .11), st, bev=.012)
pon('boombox', (-.36, .24, .42), 10, .8); balon((.42, -.24, .22), .12, (20, 25, 40)); pon('Ukulele_01', (.74, .36, .42), -18, .95, tilt=(-10, 0)) 
cojin((.34, .3, .24), (1.02, .22, .54), denim if 'denim' in globals() else tex('denim_fabric', .5, '1k', tint='#bcd0f0'), (0, 0, -12)) if False else None
leo((.13, .2, .42), .115, 28, (.1, -.45))
fondo('kloofendal_48d_partly_cloudy_puresky', .4, .6); sun(26, -50, 4.6, .6, (1, .8, .54)); hojas_sombra((.2, 4.4, 1.6), 26, -50, 5, 2, 3, 5)
camera((-.1, -2.0, .86), (.12, .3, .7), 35, 3.2, (.13, .1, .6)); EXP = .05
