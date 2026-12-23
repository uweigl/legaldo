from x_c import *
pisom(0, c=('#efe3c8', '#4f7a5a', '#b5452f', '#e0b354'), estilo=2); tablas(1.6, '#f4cf6a', -3, 3, 0, 2.8, win=((1.36, 1.3, .95, 1.05, '#2f7f86'),))
im = Image.new('RGB', (1500, 1050), '#24483c'); q = ImageDraw.Draw(im); r = random.Random(2)
for i in range(60): x, y, k = r.uniform(0, 1500), r.uniform(0, 1050), r.uniform(100, 420); q.line((x, y, x + k, y - k * .12), fill='#2b5145', width=int(r.uniform(14, 44)))
im = im.filter(ImageFilter.GaussianBlur(16)); p0 = Image.open(words(1500, 1050, [('AVISO DE TARIFAS', .12, 'serifb', .1, '#f3efe0'), ('Mensualidad', .88, 'serifi', .075, '#f3efe0', .42)], '#000000')).convert('L'); im.paste('#f3efe0', (0, 0), p0); d = ImageDraw.Draw(im)
for i, (a, c) in enumerate(((210, '#9fd0e4'), (290, '#9fd0e4'), (380, '#f3d06a'), (500, '#ef9a86'))):
    x = 300 + i * 175; [d.line((x + k * 9 + r.uniform(-2, 2), 830, x + k * 9 + r.uniform(-2, 2), 830 - a + r.uniform(-4, 4)), fill=c, width=6) for k in range(12)]; d.rectangle((x - 4, 830 - a, x + 106, 830), outline='#f3efe0', width=5)
d.line((230, 832, 1060, 832), fill='#f3efe0', width=7); d.line((250, 452, 1180, 446), fill='#ffffff', width=9); d.rounded_rectangle((1185, 420, 1305, 515), 12, fill='#f3d06a'); d.arc((1205, 355, 1285, 475), 180, 360, fill='#ffffff', width=13)
def piz(): marco(guarda(im), 1.35, .945, (0, 0, 0), 0, '#7a4a26', .05); box((1.3, .07, .02), (0, -.03, -.53), wood('band', '#4a2410', '#7a4220', '#a86a3a')); [lathe([(0, 0), (.006, 0), (.006, .05), (0, .05)], (-.3 + i * .09, -.045, -.514), col('tiza', c, .9), 10, rot=(0, math.pi / 2, .3 * i)) for i, c in enumerate(('#ffffff', '#f3d06a', '#ef9a86'))]
grp(piz, (-.46, 1.52, 1.32))
pon('SchoolDesk_01', (.42, .72, 0), -10, .92); T = .81
for i, c in enumerate(('#2a6f8f', '#c2562a', '#3f8a5a')): box((.2, .26, .013), (.28, .72, T + .007 + i * .0135), col('cuad', c, .45), (0, 0, rad((-8, 6, -2)[i])), .002)
sheet(words(800, 1040, [('CUADERNO', .3, 'sans', .09, '#5a3a10')], '#e9b43a'), .19, .25, (.28, .72, T + .0415), (0, 0, -2), 0); [lapiz((.5, .56 + i * .02, T), 70 + i * 12, c) for i, c in enumerate(('#e0a21c', '#2f7fc4'))]
leo((.54, .74, T), .098, -36, (-.4, .45))
pon('SchoolChair_01', (-.62, .75, 0), 155, .95) if False else pon('painted_wooden_chair_01', (-.72, .72, 0), 200, 1.0)
def moch():
    m = tex('denim_fabric', .35, '1k', tint='#7fa4e6'); k = col('cierre', '#d9a12a', .4); cojin((.3, .42, .17), (0, 0, .21), m, (90, 0, 0)); cojin((.23, .2, .09), (0, -.085, .12), m, (90, 0, 0)); tubo([(-.115, -.085, .27), (-.06, -.098, .365), (.06, -.098, .365), (.115, -.085, .27)], .0035, k); tubo([(-.09, -.12, .185), (0, -.135, .195), (.09, -.12, .185)], .003, k); tubo([(-.035, .02, .41), (-.02, .02, .455), (.02, .02, .455), (.035, .02, .41)], .009, m)
grp(moch, (-.72, .66, .47), 12, .95)
patio(-.4, 8, 4.5); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .6); ventana((-.1, 1.1, 1.0), 33, 50, 5.2, (1, .87, .66), w=2.6, h=2.0, gap=.18, blade=0, dist=3, cols=3); area((-1.8, -1.6, 2.4), (0, .8, .9), 1.8, 70, (1, .95, .88)); area((1.6, -1.2, 1.8), (.4, .8, .9), 1.2, 24)
camera((.05, -1.75, 1.28), (.02, .9, 1.08), 36, 4, (.3, .8, 1.0)); EXP = .1
